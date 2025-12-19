import { GroupCard } from '@/components/organisms/GroupCard/GroupCard';
import { Card, CardContent } from '@/components/ui/card';
import { getCurrentUser } from '@/lib/auth/utils';
import connectDB from '@/lib/db/connect';
import { getGroupsByUserId } from '@/lib/repos/group.repo';
import { getUserByFirebaseUid } from '@/lib/repos/user.repo';
import { CreateGroupForm } from './CreateGroupForm';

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
		description: group.description,
		currency: group.currency,
		members: group.members || [],
		createdBy: group.createdBy,
	}));
}

export default async function GroupsPage() {
	await connectDB();
	const decodedToken = await getCurrentUser();
	if (!decodedToken) {
		return <div className='p-8'>Unauthorized</div>;
	}

	const groups = await getGroups();

	return (
		<div className='space-y-6'>
			<div className='flex justify-between items-center'>
				<div>
					<h1 className='text-3xl font-bold tracking-tight'>Groups</h1>
					<p className='text-muted-foreground mt-1'>Manage your expense groups</p>
				</div>
				<CreateGroupForm />
			</div>

			{groups.length === 0 ? (
				<Card>
					<CardContent className='pt-6'>
						<p className='text-center text-muted-foreground'>
							No groups yet. Create one to get started!
						</p>
					</CardContent>
				</Card>
			) : (
				<div className='grid gap-4 md:grid-cols-2 lg:grid-cols-3'>
					{groups.map((group) => (
						<GroupCard
							key={group.id}
							id={group.id}
							name={group.name}
							description={group.description}
							currency={group.currency}
							members={group.members || []}
						/>
					))}
				</div>
			)}
		</div>
	);
}
