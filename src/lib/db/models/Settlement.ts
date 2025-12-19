import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ISettlement extends Document {
	group: Types.ObjectId;
	fromUser: Types.ObjectId;
	toUser: Types.ObjectId;
	amount: number;
	currency: string;
	description?: string;
	settledAt: Date;
	createdAt: Date;
	updatedAt: Date;
}

const SettlementSchema = new Schema<ISettlement>(
	{
		group: {
			type: Schema.Types.ObjectId,
			ref: 'Group',
			required: true,
			index: true,
		},
		fromUser: {
			type: Schema.Types.ObjectId,
			ref: 'User',
			required: true,
		},
		toUser: {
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
		},
		settledAt: {
			type: Date,
			default: Date.now,
		},
	},
	{
		timestamps: true,
	}
);

export const SettlementModel =
	mongoose.models.Settlement || mongoose.model<ISettlement>('Settlement', SettlementSchema);
