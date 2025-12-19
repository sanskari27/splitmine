import { CategoryChart } from '@/components/organisms/CategoryChart/CategoryChart';
import { ExpenseChart } from '@/components/organisms/ExpenseChart/ExpenseChart';
import { RecentExpenses } from '@/components/organisms/RecentExpenses/RecentExpenses';
import { StatsCard } from '@/components/organisms/StatsCard/StatsCard';
import { getCurrentUser } from '@/lib/auth/utils';
import connectDB from '@/lib/db/connect';
import { getExpensesByGroupId } from '@/lib/repos/expense.repo';
import { getGroupsByUserId } from '@/lib/repos/group.repo';
import { getUserByFirebaseUid } from '@/lib/repos/user.repo';
import { DollarSign, Receipt, TrendingUp, Users } from 'lucide-react';
import { NameTagClient } from './NameTagClient';

type DashboardGroup = {
	_id: { toString(): string };
};

type DashboardExpense = {
	_id?: { toString(): string } | string;
	amount: number;
	category?: string;
	date: Date | string;
	description: string;
	currency?: string;
	group?: {
		name?: string;
	};
	paidBy?: {
		nameTag?: string;
	};
};

async function getDashboardData(userId: string) {
	// Get all groups for user
	const groups = (await getGroupsByUserId(userId)) as DashboardGroup[];

	// Get all expenses across all groups
	const allExpenses: DashboardExpense[] = [];
	for (const group of groups) {
		const expenses = (await getExpensesByGroupId(group._id.toString())) as DashboardExpense[];
		allExpenses.push(...expenses);
	}

	// Calculate stats
	const totalExpenses = allExpenses.length;
	const totalAmount = allExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
	const totalGroups = groups.length;

	// Category breakdown
	const categoryMap = new Map<string, number>();
	allExpenses.forEach((expense) => {
		const category = expense.category || 'Uncategorized';
		categoryMap.set(category, (categoryMap.get(category) || 0) + expense.amount);
	});

	// Monthly spending (last 6 months)
	const monthlyData = new Map<string, number>();
	const now = new Date();
	for (let i = 5; i >= 0; i--) {
		const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
		const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
		monthlyData.set(key, 0);
	}

	allExpenses.forEach((expense) => {
		const expenseDate = new Date(expense.date);
		const key = `${expenseDate.getFullYear()}-${String(expenseDate.getMonth() + 1).padStart(
			2,
			'0'
		)}`;
		if (monthlyData.has(key)) {
			monthlyData.set(key, monthlyData.get(key)! + expense.amount);
		}
	});

	// Recent expenses (last 5)
	const recentExpenses = allExpenses
		.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
		.slice(0, 5)
		.map((e) => ({
			id: typeof e._id === 'string' ? e._id : e._id?.toString() || '',
			description: e.description,
			amount: e.amount,
			currency: e.currency ?? 'USD',
			date: e.date,
			group: e.group?.name || 'Unknown',
			paidBy: e.paidBy?.nameTag || 'Unknown',
		}));

	return {
		stats: {
			totalExpenses,
			totalAmount,
			totalGroups,
		},
		categoryBreakdown: Array.from(categoryMap.entries()).map(([category, amount]) => ({
			category,
			amount,
		})),
		monthlySpending: Array.from(monthlyData.entries()).map(([month, amount]) => ({
			month,
			amount,
		})),
		recentExpenses,
	};
}

export default async function DashboardPage() {
	await connectDB();
	const decodedToken = await getCurrentUser();
	if (!decodedToken) {
		return <div className='p-8'>Unauthorized</div>;
	}

	const userResult = await getUserByFirebaseUid(decodedToken.uid);
	if (!userResult || Array.isArray(userResult)) {
		return <div className='p-8'>User not found</div>;
	}
	const user = userResult;

	// Fetch dashboard data
	const dashboardData = await getDashboardData(user._id.toString());

	const stats = dashboardData.stats;
	const categoryBreakdown = dashboardData.categoryBreakdown;
	const monthlySpending = dashboardData.monthlySpending;
	const recentExpenses = dashboardData.recentExpenses;

	return (
		<div className='space-y-6'>
			<header className='flex items-center justify-between'>
				<div>
					<h1 className='text-3xl font-bold tracking-tight'>
						Welcome back{user.nameTag ? `, ${user.nameTag}` : ''}!
					</h1>
					<p className='text-muted-foreground mt-1'>Here's what's happening with your expenses</p>
				</div>
			</header>

			{/* Stats Cards */}
			<div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
				<StatsCard
					title='Total Expenses'
					value={stats.totalExpenses}
					description='Across all groups'
					icon={Receipt}
				/>
				<StatsCard
					title='Total Spent'
					value={new Intl.NumberFormat('en-US', {
						style: 'currency',
						currency: 'USD',
					}).format(stats.totalAmount)}
					description='All time'
					icon={DollarSign}
				/>
				<StatsCard
					title='Active Groups'
					value={stats.totalGroups}
					description={`Groups you're part of`}
					icon={Users}
				/>
				<StatsCard
					title='Average per Expense'
					value={
						stats.totalExpenses > 0
							? new Intl.NumberFormat('en-US', {
									style: 'currency',
									currency: 'USD',
							  }).format(stats.totalAmount / stats.totalExpenses)
							: '$0.00'
					}
					description='Per expense'
					icon={TrendingUp}
				/>
			</div>

			{/* Charts Row */}
			<div className='grid gap-6 md:grid-cols-2'>
				<ExpenseChart data={monthlySpending} currency='USD' />
				<CategoryChart data={categoryBreakdown} currency='USD' />
			</div>

			{/* Recent Expenses */}
			<RecentExpenses expenses={recentExpenses} />

			<NameTagClient user={{ nameTag: user.nameTag }} />
		</div>
	);
}
