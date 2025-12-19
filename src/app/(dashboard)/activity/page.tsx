import { ActivityFeed } from '@/components/organisms/ActivityFeed/ActivityFeed';
import { Card, CardContent } from '@/components/ui/card';
import { getCurrentUser } from '@/lib/auth/utils';
import connectDB from '@/lib/db/connect';
import { getGroupsByUserId } from '@/lib/repos/group.repo';
import { getUserByFirebaseUid } from '@/lib/repos/user.repo';
import { ActivityClient } from './ActivityClient';

async function getGroups() {
	await connectDB();
	const decodedToken = await getCurrentUser();
	if (!decodedToken) return [];

	const user = await getUserByFirebaseUid(decodedToken.uid);
	if (!user) return [];

	const groups = await getGroupsByUserId(user._id.toString());
	return groups.map((group) => ({
		id: group._id.toString(),
		name: group.name,
	}));
}

export default async function ActivityPage() {
	await connectDB();
	const decodedToken = await getCurrentUser();
	if (!decodedToken) {
		return <div className='p-8'>Unauthorized</div>;
	}

	const groups = await getGroups();

	if (groups.length === 0) {
		return (
			<div className='space-y-6'>
				<div>
					<h1 className='text-3xl font-bold tracking-tight'>Activity Feed</h1>
					<p className='text-muted-foreground mt-1'>View recent activity across your groups</p>
				</div>
				<Card>
					<CardContent className='pt-6'>
						<p className='text-center text-muted-foreground'>
							No groups yet. Join a group to see activity.
						</p>
					</CardContent>
				</Card>
			</div>
		);
	}

	return (
		<div className='space-y-6'>
			<div>
				<h1 className='text-3xl font-bold tracking-tight'>Activity Feed</h1>
				<p className='text-muted-foreground mt-1'>View recent activity across your groups</p>
			</div>

			{groups.length > 1 && (
				<Card>
					<CardContent className='pt-6'>
						<ActivityClient groups={groups} />
					</CardContent>
				</Card>
			)}

			{groups.length === 1 && <ActivityFeed groupId={groups[0].id} />}
		</div>
	);
}
