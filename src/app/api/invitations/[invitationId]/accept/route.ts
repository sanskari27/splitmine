import { getCurrentUser } from '@/lib/auth/utils';
import connectDB from '@/lib/db/connect';
import { createActivity } from '@/lib/repos/activity.repo';
import { acceptInvitation, getInvitationById } from '@/lib/repos/invitation.repo';
import { createNotification } from '@/lib/repos/notification.repo';
import { getUserByFirebaseUid } from '@/lib/repos/user.repo';
import { Types } from 'mongoose';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest, { params }: { params: { invitationId: string } }) {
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

		const invitation = await getInvitationById(params.invitationId);
		if (!invitation) {
			return NextResponse.json({ error: 'Invitation not found' }, { status: 404 });
		}

		// Check if user is the invitee
		if (invitation.invitee._id.toString() !== user._id.toString()) {
			return NextResponse.json({ error: 'Access denied' }, { status: 403 });
		}

		if (invitation.status !== 'pending') {
			return NextResponse.json({ error: 'Invitation already processed' }, { status: 400 });
		}

		// Accept invitation
		const acceptedInvitation = await acceptInvitation(params.invitationId);

		// Create activity (use nameTag as identifier)
		await createActivity({
			group: new Types.ObjectId(invitation.group._id.toString()),
			user: new Types.ObjectId(user._id.toString()),
			type: 'invitation_accepted',
			description: `${user.nameTag || 'User'} accepted invitation to join ${invitation.group.name}`,
		});

		// Notify group members
		if (invitation.group.members && Array.isArray(invitation.group.members)) {
			for (const member of invitation.group.members) {
				if (member._id.toString() !== user._id.toString()) {
					await createNotification({
						user: new Types.ObjectId(member._id.toString()),
						type: 'member_added',
						title: 'New Member',
						message: `${user.nameTag || 'User'} joined ${invitation.group.name}`,
						group: new Types.ObjectId(invitation.group._id.toString()),
					});
				}
			}
		}

		return NextResponse.json({
			invitation: {
				id: acceptedInvitation._id,
				status: acceptedInvitation.status,
				group: acceptedInvitation.group,
			},
		});
	} catch (error) {
		console.error('Accept invitation error:', error);
		return NextResponse.json({ error: 'Failed to accept invitation' }, { status: 500 });
	}
}
