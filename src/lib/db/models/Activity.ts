import type { Metadata } from '@/lib/types/common';
import mongoose, { Document, Schema, Types } from 'mongoose';

export type ActivityType =
	| 'expense_added'
	| 'expense_updated'
	| 'expense_deleted'
	| 'settlement_added'
	| 'member_added'
	| 'member_removed'
	| 'group_created'
	| 'invitation_sent'
	| 'invitation_accepted'
	| 'invitation_declined';

export interface IActivity extends Document {
	group: Types.ObjectId;
	user: Types.ObjectId;
	type: ActivityType;
	description: string;
	metadata?: Metadata;
	createdAt: Date;
}

const ActivitySchema = new Schema<IActivity>(
	{
		group: {
			type: Schema.Types.ObjectId,
			ref: 'Group',
			required: true,
			index: true,
		},
		user: {
			type: Schema.Types.ObjectId,
			ref: 'User',
			required: true,
		},
		type: {
			type: String,
			enum: [
				'expense_added',
				'expense_updated',
				'expense_deleted',
				'settlement_added',
				'member_added',
				'member_removed',
				'group_created',
				'invitation_sent',
				'invitation_accepted',
				'invitation_declined',
			],
			required: true,
		},
		description: {
			type: String,
			required: true,
		},
		metadata: {
			type: Schema.Types.Mixed,
		},
	},
	{
		timestamps: true,
	}
);

// Index for efficient querying by group and date
ActivitySchema.index({ group: 1, createdAt: -1 });

export const ActivityModel =
	mongoose.models.Activity || mongoose.model<IActivity>('Activity', ActivitySchema);
