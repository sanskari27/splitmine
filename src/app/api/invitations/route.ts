import { getCurrentUser } from '@/lib/auth/utils';
import connectDB from '@/lib/db/connect';
import { getInvitationsByUserId } from '@/lib/repos/invitation.repo';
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

		const invitations = await getInvitationsByUserId(user._id.toString());

		return NextResponse.json({
			invitations: invitations.map((invitation) => ({
				id: invitation._id,
				inviter: invitation.inviter,
				group: invitation.group,
				status: invitation.status,
				createdAt: invitation.createdAt,
				updatedAt: invitation.updatedAt,
			})),
		});
	} catch (error) {
		console.error('Get invitations error:', error);
		return NextResponse.json({ error: 'Failed to fetch invitations' }, { status: 500 });
	}
}
