import { ExpenseModel, ISplit } from '@/lib/db/models/Expense';
import { Types } from 'mongoose';

export interface CreateExpenseInput {
	group: Types.ObjectId;
	paidBy: Types.ObjectId;
	amount: number;
	currency?: string;
	description: string;
	category?: string;
	date?: Date;
	splits: ISplit[];
}

export interface UpdateExpenseInput {
	amount?: number;
	currency?: string;
	description?: string;
	category?: string;
	date?: Date;
	splits?: ISplit[];
}

export async function getExpensesByGroupId(groupId: string) {
	return ExpenseModel.find({ group: groupId })
		.populate('paidBy', 'nameTag nameTagName nameTagNumber email name photoURL')
		.populate('splits.user', 'nameTag nameTagName nameTagNumber email name photoURL')
		.sort({ createdAt: -1 })
		.lean();
}

export async function getExpenseById(expenseId: string) {
	return ExpenseModel.findById(expenseId)
		.populate('paidBy', 'nameTag nameTagName nameTagNumber email name photoURL')
		.populate('splits.user', 'nameTag nameTagName nameTagNumber email name photoURL')
		.populate('group', 'name currency')
		.lean();
}

export async function createExpense(expenseData: CreateExpenseInput) {
	return ExpenseModel.create(expenseData);
}

export async function updateExpense(expenseId: string, updates: UpdateExpenseInput) {
	return ExpenseModel.findByIdAndUpdate(expenseId, updates, { new: true })
		.populate('paidBy', 'nameTag nameTagName nameTagNumber email name photoURL')
		.populate('splits.user', 'nameTag nameTagName nameTagNumber email name photoURL')
		.lean();
}

export async function deleteExpense(expenseId: string) {
	return ExpenseModel.findByIdAndDelete(expenseId);
}

export async function getExpensesByUserId(userId: string) {
	return ExpenseModel.find({
		$or: [{ paidBy: userId }, { 'splits.user': userId }],
	})
		.populate('paidBy', 'nameTag nameTagName nameTagNumber email name photoURL')
		.populate('splits.user', 'nameTag nameTagName nameTagNumber email name photoURL')
		.populate('group', 'name currency')
		.sort({ createdAt: -1 })
		.lean();
}
