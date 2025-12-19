import { calculateDebts, simplifyDebts } from '@/lib/algorithms/debt-simplification';
import { getCurrentUser } from '@/lib/auth/utils';
import connectDB from '@/lib/db/connect';
import { getExpensesByGroupId } from '@/lib/repos/expense.repo';
import { isUserMemberOfGroup } from '@/lib/repos/group.repo';
import { getSettlementsByGroupId } from '@/lib/repos/settlement.repo';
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

		const { searchParams } = new URL(request.url);
		const groupId = searchParams.get('groupId');

		if (!groupId) {
			return NextResponse.json({ error: 'groupId is required' }, { status: 400 });
		}

		// Check if user is a member
		const isMember = await isUserMemberOfGroup(groupId, user._id.toString());
		if (!isMember) {
			return NextResponse.json({ error: 'Access denied' }, { status: 403 });
		}

		// Get expenses and settlements
		const expenses = await getExpensesByGroupId(groupId);
		const settlements = await getSettlementsByGroupId(groupId);

		// Convert to algorithm format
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

		// Calculate debts
		const debts = calculateDebts(expenseData, settlementData);

		// Simplify debts
		const simplifiedDebts = simplifyDebts(debts);

		return NextResponse.json({
			debts: simplifiedDebts,
		});
	} catch (error) {
		console.error('Get debts error:', error);
		return NextResponse.json({ error: 'Failed to calculate debts' }, { status: 500 });
	}
}
