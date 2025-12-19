import { getCurrentUser } from '@/lib/auth/utils';
import connectDB from '@/lib/db/connect';
import { declineInvitation, getInvitationById } from '@/lib/repos/invitation.repo';
import { getUserByFirebaseUid } from '@/lib/repos/user.repo';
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

		// Decline invitation
		const declinedInvitation = await declineInvitation(params.invitationId);

		return NextResponse.json({
			invitation: {
				id: declinedInvitation._id,
				status: declinedInvitation.status,
			},
		});
	} catch (error) {
		console.error('Decline invitation error:', error);
		return NextResponse.json({ error: 'Failed to decline invitation' }, { status: 500 });
	}
}
