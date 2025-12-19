import { NotificationModel, NotificationType } from '@/lib/db/models/Notification';
import type { Metadata } from '@/lib/types/common';
import { Types } from 'mongoose';

export interface CreateNotificationInput {
	user: Types.ObjectId;
	type: NotificationType;
	title: string;
	message: string;
	group?: Types.ObjectId;
	expense?: Types.ObjectId;
	invitation?: Types.ObjectId;
	metadata?: Metadata;
}

export async function getNotificationsByUserId(userId: string, limit: number = 50) {
	return NotificationModel.find({ user: userId })
		.populate('group', 'name')
		.populate('expense', 'description amount')
		.populate('invitation', 'status')
		.sort({ createdAt: -1 })
		.limit(limit)
		.lean();
}

export async function getUnreadNotificationsByUserId(userId: string) {
	return NotificationModel.find({ user: userId, read: false })
		.populate('group', 'name')
		.populate('expense', 'description amount')
		.populate('invitation', 'status')
		.sort({ createdAt: -1 })
		.lean();
}

export async function getNotificationById(notificationId: string) {
	return NotificationModel.findById(notificationId)
		.populate('group', 'name')
		.populate('expense', 'description amount')
		.populate('invitation', 'status')
		.lean();
}

export async function createNotification(notificationData: CreateNotificationInput) {
	return NotificationModel.create(notificationData);
}

export async function markNotificationAsRead(notificationId: string) {
	return NotificationModel.findByIdAndUpdate(notificationId, { read: true }, { new: true }).lean();
}

export async function markAllNotificationsAsRead(userId: string) {
	return NotificationModel.updateMany({ user: userId, read: false }, { read: true });
}

export async function deleteNotification(notificationId: string) {
	return NotificationModel.findByIdAndDelete(notificationId);
}

export async function getUnreadNotificationCount(userId: string) {
	return NotificationModel.countDocuments({ user: userId, read: false });
}
