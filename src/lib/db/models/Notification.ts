import type { Metadata } from '@/lib/types/common';
import mongoose, { Document, Schema, Types } from 'mongoose';

export type NotificationType =
	| 'expense_added'
	| 'expense_updated'
	| 'settlement_added'
	| 'invitation_received'
	| 'invitation_accepted'
	| 'member_added';

export interface INotification extends Document {
	user: Types.ObjectId;
	type: NotificationType;
	title: string;
	message: string;
	read: boolean;
	group?: Types.ObjectId;
	expense?: Types.ObjectId;
	invitation?: Types.ObjectId;
	metadata?: Metadata;
	createdAt: Date;
	updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
	{
		user: {
			type: Schema.Types.ObjectId,
			ref: 'User',
			required: true,
			index: true,
		},
		type: {
			type: String,
			enum: [
				'expense_added',
				'expense_updated',
				'settlement_added',
				'invitation_received',
				'invitation_accepted',
				'member_added',
			],
			required: true,
		},
		title: {
			type: String,
			required: true,
		},
		message: {
			type: String,
			required: true,
		},
		read: {
			type: Boolean,
			default: false,
			index: true,
		},
		group: {
			type: Schema.Types.ObjectId,
			ref: 'Group',
		},
		expense: {
			type: Schema.Types.ObjectId,
			ref: 'Expense',
		},
		invitation: {
			type: Schema.Types.ObjectId,
			ref: 'Invitation',
		},
		metadata: {
			type: Schema.Types.Mixed,
		},
	},
	{
		timestamps: true,
	}
);

// Index for efficient querying by user and read status
NotificationSchema.index({ user: 1, read: 1, createdAt: -1 });

export const NotificationModel =
	mongoose.models.Notification || mongoose.model<INotification>('Notification', NotificationSchema);
