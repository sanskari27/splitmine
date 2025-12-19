import { getCurrentUser } from '@/lib/auth/utils';
import connectDB from '@/lib/db/connect';
import { getGroupById, isUserMemberOfGroup } from '@/lib/repos/group.repo';
import { checkExistingInvitation, createInvitation } from '@/lib/repos/invitation.repo';
import { createNotification } from '@/lib/repos/notification.repo';
import { getUserByFirebaseUid, getUserByNameTag } from '@/lib/repos/user.repo';
import { Types } from 'mongoose';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const inviteSchema = z.object({
	nameTag: z.string().min(1),
});

export async function POST(request: NextRequest, { params }: { params: { groupId: string } }) {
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

		const group = await getGroupById(params.groupId);
		if (!group) {
			return NextResponse.json({ error: 'Group not found' }, { status: 404 });
		}

		// Check if user is a member
		const isMember = await isUserMemberOfGroup(params.groupId, user._id.toString());
		if (!isMember) {
			return NextResponse.json({ error: 'Access denied' }, { status: 403 });
		}

		const body = await request.json();
		const { nameTag } = inviteSchema.parse(body);

		// Find user by name tag
		const invitee = await getUserByNameTag(nameTag);
		if (!invitee) {
			return NextResponse.json({ error: 'User not found' }, { status: 404 });
		}

		// Cannot invite yourself
		if (invitee._id.toString() === user._id.toString()) {
			return NextResponse.json({ error: 'Cannot invite yourself' }, { status: 400 });
		}

		// Check if user is already a member
		const isAlreadyMember = await isUserMemberOfGroup(params.groupId, invitee._id.toString());
		if (isAlreadyMember) {
			return NextResponse.json({ error: 'User is already a member' }, { status: 400 });
		}

		// Check for existing pending invitation
		const existingInvitation = await checkExistingInvitation(
			params.groupId,
			invitee._id.toString()
		);
		if (existingInvitation) {
			return NextResponse.json({ error: 'Invitation already sent' }, { status: 400 });
		}

		// Create invitation
		const invitation = await createInvitation({
			inviter: new Types.ObjectId(user._id.toString()),
			invitee: new Types.ObjectId(invitee._id.toString()),
			group: new Types.ObjectId(params.groupId),
		});

		// Create notification for invitee (use nameTag as identifier)
		await createNotification({
			user: new Types.ObjectId(invitee._id.toString()),
			type: 'invitation_received',
			title: 'Group Invitation',
			message: `${user.nameTag || 'User'} invited you to join ${group.name}`,
			group: new Types.ObjectId(params.groupId),
			invitation: new Types.ObjectId(invitation._id.toString()),
		});

		return NextResponse.json({
			invitation: {
				id: invitation._id,
				inviter: user.nameTag,
				invitee: invitee.nameTag,
				group: group.name,
				status: invitation.status,
				createdAt: invitation.createdAt,
			},
		});
	} catch (error) {
		if (error instanceof z.ZodError) {
			return NextResponse.json(
				{ error: 'Invalid request data', details: error.errors },
				{ status: 400 }
			);
		}
		console.error('Invite user error:', error);
		return NextResponse.json({ error: 'Failed to invite user' }, { status: 500 });
	}
}
