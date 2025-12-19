import { Card, CardContent } from '@/components/ui/card';
import { getCurrentUser } from '@/lib/auth/utils';
import connectDB from '@/lib/db/connect';
import { getInvitationsByUserId } from '@/lib/repos/invitation.repo';
import { getUserByFirebaseUid } from '@/lib/repos/user.repo';
import { InvitationsClient } from './InvitationsClient';

async function getInvitations() {
	await connectDB();
	const decodedToken = await getCurrentUser();
	if (!decodedToken) return [];

	const user = await getUserByFirebaseUid(decodedToken.uid);
	if (!user) return [];

	const invitations = await getInvitationsByUserId(user._id.toString());
	return invitations.map((invitation) => ({
		id: invitation._id.toString(),
		inviter: invitation.inviter,
		group: invitation.group,
		status: invitation.status,
		createdAt: invitation.createdAt,
	}));
}

export default async function InvitationsPage() {
	await connectDB();
	const decodedToken = await getCurrentUser();
	if (!decodedToken) {
		return <div className='p-8'>Unauthorized</div>;
	}

	const invitations = await getInvitations();

	return (
		<div className='space-y-6'>
			<div>
				<h1 className='text-3xl font-bold tracking-tight'>Invitations</h1>
				<p className='text-muted-foreground mt-1'>Manage your group invitations</p>
			</div>

			{invitations.length === 0 ? (
				<Card>
					<CardContent className='pt-6'>
						<p className='text-center text-muted-foreground'>No pending invitations</p>
					</CardContent>
				</Card>
			) : (
				<div className='space-y-4'>
					<InvitationsClient invitations={invitations} />
				</div>
			)}
		</div>
	);
}
