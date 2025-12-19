import { GroupModel } from '@/lib/db/models/Group';
import { InvitationModel } from '@/lib/db/models/Invitation';
import { Types } from 'mongoose';

export interface CreateInvitationInput {
	inviter: Types.ObjectId;
	invitee: Types.ObjectId;
	group: Types.ObjectId;
}

export async function createInvitation(invitationData: CreateInvitationInput) {
	return InvitationModel.create(invitationData);
}

export async function getInvitationsByUserId(userId: string) {
	return InvitationModel.find({ invitee: userId, status: 'pending' })
		.populate('group', 'name description currency')
		.populate('inviter', 'nameTag nameTagName nameTagNumber email name photoURL')
		.sort({ createdAt: -1 })
		.lean();
}

export async function getInvitationById(invitationId: string) {
	return InvitationModel.findById(invitationId)
		.populate('group', 'name description currency members')
		.populate('inviter', 'nameTag nameTagName nameTagNumber email name photoURL')
		.populate('invitee', 'nameTag nameTagName nameTagNumber email name photoURL')
		.lean();
}

export async function acceptInvitation(invitationId: string) {
	const invitation = await InvitationModel.findById(invitationId);
	if (!invitation) {
		throw new Error('Invitation not found');
	}

	// Add user to group
	await GroupModel.findByIdAndUpdate(invitation.group, {
		$addToSet: { members: invitation.invitee },
	});

	// Update invitation status
	return InvitationModel.findByIdAndUpdate(invitationId, { status: 'accepted' }, { new: true })
		.populate('group', 'name description currency')
		.populate('inviter', 'nameTag nameTagName nameTagNumber email name photoURL')
		.populate('invitee', 'nameTag nameTagName nameTagNumber email name photoURL')
		.lean();
}

export async function declineInvitation(invitationId: string) {
	return InvitationModel.findByIdAndUpdate(invitationId, { status: 'declined' }, { new: true })
		.populate('group', 'name description currency')
		.populate('inviter', 'nameTag nameTagName nameTagNumber email name photoURL')
		.populate('invitee', 'nameTag nameTagName nameTagNumber email name photoURL')
		.lean();
}

export async function checkExistingInvitation(groupId: string, inviteeId: string) {
	return InvitationModel.findOne({
		group: groupId,
		invitee: inviteeId,
		status: 'pending',
	}).lean();
}

export async function getInvitationsByGroupId(groupId: string) {
	return InvitationModel.find({ group: groupId })
		.populate('inviter', 'nameTag nameTagName nameTagNumber email name photoURL')
		.populate('invitee', 'nameTag nameTagName nameTagNumber email name photoURL')
		.sort({ createdAt: -1 })
		.lean();
}
