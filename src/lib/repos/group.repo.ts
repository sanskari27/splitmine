import { GroupModel } from '@/lib/db/models/Group';
import { Types } from 'mongoose';

export interface CreateGroupInput {
	name: string;
	description?: string;
	members: Types.ObjectId[];
	createdBy: Types.ObjectId;
	currency?: string;
}

export interface UpdateGroupInput {
	name?: string;
	description?: string;
	currency?: string;
}

export async function getGroupsByUserId(userId: string) {
	return GroupModel.find({ members: userId })
		.populate('members', 'nameTag nameTagName nameTagNumber email name photoURL')
		.populate('createdBy', 'nameTag nameTagName nameTagNumber email name photoURL')
		.sort({ updatedAt: -1 })
		.lean();
}

export async function getGroupById(groupId: string) {
	return GroupModel.findById(groupId)
		.populate('members', 'nameTag nameTagName nameTagNumber email name photoURL')
		.populate('createdBy', 'nameTag nameTagName nameTagNumber email name photoURL')
		.lean();
}

export async function createGroup(groupData: CreateGroupInput) {
	return GroupModel.create(groupData);
}

export async function updateGroup(groupId: string, updates: UpdateGroupInput) {
	return GroupModel.findByIdAndUpdate(groupId, updates, { new: true }).lean();
}

export async function deleteGroup(groupId: string) {
	return GroupModel.findByIdAndDelete(groupId);
}

export async function addMemberToGroup(groupId: string, userId: string) {
	return GroupModel.findByIdAndUpdate(groupId, { $addToSet: { members: userId } }, { new: true })
		.populate('members', 'nameTag nameTagName nameTagNumber email name photoURL')
		.lean();
}

export async function removeMemberFromGroup(groupId: string, userId: string) {
	return GroupModel.findByIdAndUpdate(groupId, { $pull: { members: userId } }, { new: true })
		.populate('members', 'nameTag nameTagName nameTagNumber email name photoURL')
		.lean();
}

export async function isUserMemberOfGroup(groupId: string, userId: string) {
	const group = await GroupModel.findOne({
		_id: groupId,
		members: userId,
	});
	return !!group;
}
