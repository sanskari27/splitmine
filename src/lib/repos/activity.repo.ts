import { ActivityModel, ActivityType } from '@/lib/db/models/Activity';
import type { Metadata } from '@/lib/types/common';
import { Types } from 'mongoose';

export interface CreateActivityInput {
	group: Types.ObjectId;
	user: Types.ObjectId;
	type: ActivityType;
	description: string;
	metadata?: Metadata;
}

export async function getActivitiesByGroupId(groupId: string, limit: number = 50) {
	return ActivityModel.find({ group: groupId })
		.populate('user', 'nameTag nameTagName nameTagNumber email name photoURL')
		.sort({ createdAt: -1 })
		.limit(limit)
		.lean();
}

export async function getActivityById(activityId: string) {
	return ActivityModel.findById(activityId)
		.populate('user', 'nameTag nameTagName nameTagNumber email name photoURL')
		.populate('group', 'name')
		.lean();
}

export async function createActivity(activityData: CreateActivityInput) {
	return ActivityModel.create(activityData);
}

export async function deleteActivity(activityId: string) {
	return ActivityModel.findByIdAndDelete(activityId);
}
