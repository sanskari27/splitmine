import { getCurrentUser } from '@/lib/auth/utils';
import connectDB from '@/lib/db/connect';
import { getNotificationById, markNotificationAsRead } from '@/lib/repos/notification.repo';
import { getUserByFirebaseUid } from '@/lib/repos/user.repo';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(
	request: NextRequest,
	{ params }: { params: { notificationId: string } }
) {
	try {
		await connectDB();

		const decodedToken = await getCurrentUser();
		if (!decodedToken) {
			return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
		}

		const user = await getUserByFirebaseUid(decodedToken.uid);
		if (!user) {
			return NextResponse.json({ error: 'User not found' }, { status: 404 });
		}

		const notification = await getNotificationById(params.notificationId);
		if (!notification) {
			return NextResponse.json({ error: 'Notification not found' }, { status: 404 });
		}

		// Check if user owns this notification
		if (notification.user._id.toString() !== user._id.toString()) {
			return NextResponse.json({ error: 'Access denied' }, { status: 403 });
		}

		const updatedNotification = await markNotificationAsRead(params.notificationId);

		return NextResponse.json({
			notification: {
				id: updatedNotification._id,
				read: updatedNotification.read,
			},
		});
	} catch (error) {
		console.error('Mark notification as read error:', error);
		return NextResponse.json({ error: 'Failed to update notification' }, { status: 500 });
	}
}
