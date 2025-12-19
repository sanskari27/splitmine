import { getCurrentUser } from '@/lib/auth/utils';
import connectDB from '@/lib/db/connect';
import { createActivity } from '@/lib/repos/activity.repo';
import { createExpense, getExpensesByGroupId } from '@/lib/repos/expense.repo';
import { getGroupById, isUserMemberOfGroup } from '@/lib/repos/group.repo';
import { createNotification } from '@/lib/repos/notification.repo';
import { getUserByFirebaseUid } from '@/lib/repos/user.repo';
import { Types } from 'mongoose';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const createExpenseSchema = z.object({
	groupId: z.string().min(1),
	amount: z.number().positive(),
	currency: z.string().length(3).optional(),
	description: z.string().min(1).max(500),
	category: z.string().max(50).optional(),
	date: z.string().optional(),
	splits: z
		.array(
			z.object({
				userId: z.string().min(1),
				amount: z.number().nonnegative(),
				percentage: z.number().min(0).max(100).optional(),
			})
		)
		.min(1),
});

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

		const expenses = await getExpensesByGroupId(groupId);

		return NextResponse.json({
			expenses: expenses.map((expense) => ({
				id: expense._id,
				group: expense.group,
				paidBy: expense.paidBy,
				amount: expense.amount,
				currency: expense.currency,
				description: expense.description,
				category: expense.category,
				date: expense.date,
				splits: expense.splits,
				createdAt: expense.createdAt,
				updatedAt: expense.updatedAt,
			})),
		});
	} catch (error) {
		console.error('Get expenses error:', error);
		return NextResponse.json({ error: 'Failed to fetch expenses' }, { status: 500 });
	}
}

export async function POST(request: NextRequest) {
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

		const body = await request.json();
		const { groupId, amount, currency, description, category, date, splits } =
			createExpenseSchema.parse(body);

		// Check if user is a member
		const isMember = await isUserMemberOfGroup(groupId, user._id.toString());
		if (!isMember) {
			return NextResponse.json({ error: 'Access denied' }, { status: 403 });
		}

		const group = await getGroupById(groupId);
		if (!group) {
			return NextResponse.json({ error: 'Group not found' }, { status: 404 });
		}

		// Create expense
		const expense = await createExpense({
			group: new Types.ObjectId(groupId),
			paidBy: new Types.ObjectId(user._id.toString()),
			amount,
			currency: currency || group.currency || 'USD',
			description,
			category,
			date: date ? new Date(date) : new Date(),
			splits: splits.map((split) => ({
				user: new Types.ObjectId(split.userId),
				amount: split.amount,
				percentage: split.percentage,
			})),
		});

		// Create activity (use nameTag as identifier)
		await createActivity({
			group: new Types.ObjectId(groupId),
			user: new Types.ObjectId(user._id.toString()),
			type: 'expense_added',
			description: `${user.nameTag || 'User'} added expense: ${description}`,
			metadata: { expenseId: expense._id.toString() },
		});

		// Notify group members (except the one who added) using nameTag as identifier
		if (group.members && Array.isArray(group.members)) {
			for (const member of group.members) {
				if (member._id.toString() !== user._id.toString()) {
					await createNotification({
						user: new Types.ObjectId(member._id.toString()),
						type: 'expense_added',
						title: 'New Expense',
						message: `${user.nameTag || 'User'} added "${description}"`,
						group: new Types.ObjectId(groupId),
						expense: new Types.ObjectId(expense._id.toString()),
					});
				}
			}
		}

		return NextResponse.json({
			expense: {
				id: expense._id,
				group: expense.group,
				paidBy: expense.paidBy,
				amount: expense.amount,
				currency: expense.currency,
				description: expense.description,
				category: expense.category,
				date: expense.date,
				splits: expense.splits,
				createdAt: expense.createdAt,
				updatedAt: expense.updatedAt,
			},
		});
	} catch (error) {
		if (error instanceof z.ZodError) {
			return NextResponse.json(
				{ error: 'Invalid request data', details: error.errors },
				{ status: 400 }
			);
		}
		console.error('Create expense error:', error);
		return NextResponse.json({ error: 'Failed to create expense' }, { status: 500 });
	}
}
