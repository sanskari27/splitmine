import { getCurrentUser } from '@/lib/auth/utils';
import connectDB from '@/lib/db/connect';
import { getUnreadNotificationsByUserId } from '@/lib/repos/notification.repo';
import { getUserByFirebaseUid } from '@/lib/repos/user.repo';
import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
	try {
		await connectDB();

		const decodedToken = await getCurrentUser();
		if (!decodedToken) {
			return new Response('Unauthorized', { status: 401 });
		}

		const user = await getUserByFirebaseUid(decodedToken.uid);
		if (!user) {
			return new Response('User not found', { status: 404 });
		}

		// Create a readable stream for SSE
		const stream = new ReadableStream({
			async start(controller) {
				const encoder = new TextEncoder();

				// Send initial connection message
				controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'connected' })}\n\n`));

				// Poll for new notifications every 5 seconds
				let lastCheck = Date.now();
				const pollInterval = setInterval(async () => {
					try {
						const notifications = await getUnreadNotificationsByUserId(user._id.toString());
						const unreadCount = notifications.length;

						// Send update if there are new notifications
						if (unreadCount > 0) {
							controller.enqueue(
								encoder.encode(
									`data: ${JSON.stringify({
										type: 'notification',
										count: unreadCount,
										notifications,
									})}\n\n`
								)
							);
						} else {
							// Send heartbeat
							controller.enqueue(
								encoder.encode(
									`data: ${JSON.stringify({ type: 'heartbeat', timestamp: Date.now() })}\n\n`
								)
							);
						}
					} catch (error) {
						console.error('SSE polling error:', error);
					}
				}, 5000);

				// Cleanup on client disconnect
				request.signal.addEventListener('abort', () => {
					clearInterval(pollInterval);
					controller.close();
				});
			},
		});

		return new Response(stream, {
			headers: {
				'Content-Type': 'text/event-stream',
				'Cache-Control': 'no-cache',
				Connection: 'keep-alive',
			},
		});
	} catch (error) {
		console.error('SSE error:', error);
		return new Response('Internal Server Error', { status: 500 });
	}
}
