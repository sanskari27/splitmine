import { getCurrentUser } from '@/lib/auth/utils';
import connectDB from '@/lib/db/connect';
import { getExpensesByGroupId } from '@/lib/repos/expense.repo';
import { getGroupsByUserId } from '@/lib/repos/group.repo';
import { getUserByFirebaseUid } from '@/lib/repos/user.repo';
import { NextResponse } from 'next/server';

export async function GET() {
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

		// Get all groups for user
		const groups = await getGroupsByUserId(user._id.toString());

		// Get all expenses across all groups
		const allExpenses = [];
		for (const group of groups) {
			const expenses = await getExpensesByGroupId(group._id.toString());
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
				id: e._id.toString(),
				description: e.description,
				amount: e.amount,
				currency: e.currency || 'USD',
				date: e.date,
				group: e.group?.name || 'Unknown',
				paidBy: e.paidBy?.nameTag || 'Unknown',
			}));

		return NextResponse.json({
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
		});
	} catch (error) {
		console.error('Get dashboard stats error:', error);
		return NextResponse.json({ error: 'Failed to fetch dashboard stats' }, { status: 500 });
	}
}
