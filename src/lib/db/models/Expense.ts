import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ISplit {
	user: Types.ObjectId;
	amount: number;
	percentage?: number;
}

export interface IExpense extends Document {
	group: Types.ObjectId;
	paidBy: Types.ObjectId;
	amount: number;
	currency: string;
	description: string;
	category?: string;
	date: Date;
	splits: ISplit[];
	createdAt: Date;
	updatedAt: Date;
}

const SplitSchema = new Schema<ISplit>(
	{
		user: {
			type: Schema.Types.ObjectId,
			ref: 'User',
			required: true,
		},
		amount: {
			type: Number,
			required: true,
		},
		percentage: {
			type: Number,
		},
	},
	{ _id: false }
);

const ExpenseSchema = new Schema<IExpense>(
	{
		group: {
			type: Schema.Types.ObjectId,
			ref: 'Group',
			required: true,
			index: true,
		},
		paidBy: {
			type: Schema.Types.ObjectId,
			ref: 'User',
			required: true,
		},
		amount: {
			type: Number,
			required: true,
		},
		currency: {
			type: String,
			default: 'USD',
		},
		description: {
			type: String,
			required: true,
		},
		category: {
			type: String,
		},
		date: {
			type: Date,
			default: Date.now,
		},
		splits: {
			type: [SplitSchema],
			required: true,
			validate: {
				validator: function (splits: ISplit[]) {
					return splits.length > 0;
				},
				message: 'Expense must have at least one split',
			},
		},
	},
	{
		timestamps: true,
	}
);

export const ExpenseModel =
	mongoose.models.Expense || mongoose.model<IExpense>('Expense', ExpenseSchema);
