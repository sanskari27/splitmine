import { ActivityFeed } from '@/components/organisms/ActivityFeed/ActivityFeed';
import { DebtVisualization } from '@/components/organisms/DebtVisualization/DebtVisualization';
import { ExpenseList } from '@/components/organisms/ExpenseList/ExpenseList';
import { SettlementPanel } from '@/components/organisms/SettlementPanel/SettlementPanel';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { calculateDebts, simplifyDebts } from '@/lib/algorithms/debt-simplification';
import { getCurrentUser } from '@/lib/auth/utils';
import connectDB from '@/lib/db/connect';
import { getExpensesByGroupId } from '@/lib/repos/expense.repo';
import { getGroupById, isUserMemberOfGroup } from '@/lib/repos/group.repo';
import { getSettlementsByGroupId } from '@/lib/repos/settlement.repo';
import { getUserByFirebaseUid } from '@/lib/repos/user.repo';
import { notFound } from 'next/navigation';
import { GroupDetailClient } from './GroupDetailClient';

async function getGroupData(groupId: string, userId: string) {
	await connectDB();
	const isMember = await isUserMemberOfGroup(groupId, userId);
	if (!isMember) return null;

	const group = await getGroupById(groupId);
	if (!group) return null;

	return {
		id: (group as { _id: { toString(): string } })._id.toString(),
		name: group.name,
		description: group.description,
		currency: group.currency,
		members: group.members || [],
		createdBy: group.createdBy,
	};
}

async function getDebts(groupId: string) {
	await connectDB();
	const expenses = await getExpensesByGroupId(groupId);
	const settlements = await getSettlementsByGroupId(groupId);

	const expenseData = expenses.map((expense) => ({
		paidBy: expense.paidBy._id.toString(),
		amount: expense.amount,
		splits: expense.splits.map((split) => ({
			user: split.user._id.toString(),
			amount: split.amount,
		})),
	}));

	const settlementData = settlements.map((settlement) => ({
		fromUser: settlement.fromUser._id.toString(),
		toUser: settlement.toUser._id.toString(),
		amount: settlement.amount,
	}));

	const debts = calculateDebts(expenseData, settlementData);
	const simplifiedDebts = simplifyDebts(debts);

	// Get user nameTags for display
	const userMap = new Map<string, string>();
	expenses.forEach((expense) => {
		if (expense.paidBy) {
			userMap.set(expense.paidBy._id.toString(), expense.paidBy.nameTag || 'Unknown');
		}
		expense.splits?.forEach((split) => {
			if (split.user) {
				userMap.set(split.user._id.toString(), split.user.nameTag || 'Unknown');
			}
		});
	});

	return simplifiedDebts.map((debt) => ({
		from: userMap.get(debt.from) || debt.from,
		to: userMap.get(debt.to) || debt.to,
		amount: debt.amount,
	}));
}

export default async function GroupDetailPage({ params }: { params: { groupId: string } }) {
	await connectDB();
	const decodedToken = await getCurrentUser();
	if (!decodedToken) {
		return <div className='p-8'>Unauthorized</div>;
	}

	const user = await getUserByFirebaseUid(decodedToken.uid);
	if (!user) {
		return <div className='p-8'>User not found</div>;
	}

	const group = await getGroupData(params.groupId, user._id.toString());
	if (!group) {
		notFound();
	}

	const debts = await getDebts(params.groupId);

	return (
		<div className='space-y-6'>
			<div className='flex justify-between items-start'>
				<div>
					<h1 className='text-3xl font-bold tracking-tight'>{group.name}</h1>
					{group.description && <p className='text-muted-foreground mt-1'>{group.description}</p>}
				</div>
				<GroupDetailClient
					groupId={params.groupId}
					members={group.members}
					currency={group.currency}
				/>
			</div>

			<div className='grid gap-6 md:grid-cols-2'>
				<Card>
					<CardHeader>
						<CardTitle>Members</CardTitle>
					</CardHeader>
					<CardContent>
						<div className='space-y-3'>
							{group.members?.map((member) => (
								<div key={member._id || member.id} className='flex items-center gap-3'>
									<Avatar>
										<AvatarImage src={member.photoURL} />
										<AvatarFallback>{member.nameTagName?.[0] || 'U'}</AvatarFallback>
									</Avatar>
									<div>
										<p className='font-medium'>{member.nameTag || 'Unknown user'}</p>
										{member.email && (
											<p className='text-sm text-muted-foreground'>{member.email}</p>
										)}
									</div>
								</div>
							))}
						</div>
					</CardContent>
				</Card>

				<DebtVisualization debts={debts} currency={group.currency} />
			</div>

			<ExpenseList groupId={params.groupId} />

			<div className='grid gap-6 md:grid-cols-2'>
				<SettlementPanel
					groupId={params.groupId}
					members={group.members}
					currency={group.currency}
				/>
				<ActivityFeed groupId={params.groupId} />
			</div>
		</div>
	);
}
