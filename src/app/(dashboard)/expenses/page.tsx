import { ExpenseForm } from '@/components/organisms/ExpenseForm/ExpenseForm';
import { ExpenseList } from '@/components/organisms/ExpenseList/ExpenseList';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getCurrentUser } from '@/lib/auth/utils';
import connectDB from '@/lib/db/connect';
import { getGroupsByUserId } from '@/lib/repos/group.repo';
import { getUserByFirebaseUid } from '@/lib/repos/user.repo';
import { ExpensesClient } from './ExpensesClient';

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
		currency: group.currency,
		members: group.members || [],
	}));
}

export default async function ExpensesPage() {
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
					<h1 className='text-3xl font-bold tracking-tight'>Expenses</h1>
					<p className='text-muted-foreground mt-1'>Track and manage your expenses</p>
				</div>
				<Card>
					<CardContent className='pt-6'>
						<p className='text-center text-muted-foreground'>
							No groups yet. Create a group to start adding expenses.
						</p>
					</CardContent>
				</Card>
			</div>
		);
	}

	return (
		<div className='space-y-6'>
			<div className='flex justify-between items-center'>
				<div>
					<h1 className='text-3xl font-bold tracking-tight'>Expenses</h1>
					<p className='text-muted-foreground mt-1'>Track and manage your expenses</p>
				</div>
			</div>

			{groups.length > 1 && (
				<Card>
					<CardHeader>
						<CardTitle>Select Group</CardTitle>
					</CardHeader>
					<CardContent>
						<ExpensesClient groups={groups} />
					</CardContent>
				</Card>
			)}

			{groups.length === 1 && (
				<>
					<Card>
						<CardHeader className='flex flex-row items-center justify-between'>
							<CardTitle>{groups[0].name} Expenses</CardTitle>
							<ExpenseForm
								groupId={groups[0].id}
								members={groups[0].members}
								currency={groups[0].currency}
							/>
						</CardHeader>
						<CardContent>
							<ExpenseList groupId={groups[0].id} />
						</CardContent>
					</Card>
				</>
			)}
		</div>
	);
}
