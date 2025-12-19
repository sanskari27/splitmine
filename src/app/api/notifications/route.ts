import { getCurrentUser } from '@/lib/auth/utils';
import connectDB from '@/lib/db/connect';
import {
	getNotificationsByUserId,
	getUnreadNotificationCount,
	markAllNotificationsAsRead,
} from '@/lib/repos/notification.repo';
import { getUserByFirebaseUid } from '@/lib/repos/user.repo';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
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

		const notifications = await getNotificationsByUserId(user._id.toString());
		const unreadCount = await getUnreadNotificationCount(user._id.toString());

		return NextResponse.json({
			notifications: notifications.map((notification) => ({
				id: notification._id,
				type: notification.type,
				title: notification.title,
				message: notification.message,
				read: notification.read,
				group: notification.group,
				expense: notification.expense,
				invitation: notification.invitation
					? {
							id: notification.invitation._id,
							status: notification.invitation.status,
					  }
					: null,
				createdAt: notification.createdAt,
			})),
			unreadCount,
		});
	} catch (error) {
		console.error('Get notifications error:', error);
		return NextResponse.json({ error: 'Failed to fetch notifications' }, { status: 500 });
	}
}

export async function POST(request: NextRequest) {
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

		const body = await request.json();
		if (body.action === 'markAllAsRead') {
			await markAllNotificationsAsRead(user._id.toString());
			return NextResponse.json({ success: true });
		}

		return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
	} catch (error) {
		console.error('Mark notifications as read error:', error);
		return NextResponse.json({ error: 'Failed to update notifications' }, { status: 500 });
	}
}
