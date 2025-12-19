import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IGroup extends Document {
	name: string;
	description?: string;
	members: Types.ObjectId[];
	createdBy: Types.ObjectId;
	currency: string;
	createdAt: Date;
	updatedAt: Date;
}

const GroupSchema = new Schema<IGroup>(
	{
		name: {
			type: String,
			required: true,
		},
		description: {
			type: String,
		},
		members: [
			{
				type: Schema.Types.ObjectId,
				ref: 'User',
				required: true,
			},
		],
		createdBy: {
			type: Schema.Types.ObjectId,
			ref: 'User',
			required: true,
		},
		currency: {
			type: String,
			default: 'USD',
		},
	},
	{
		timestamps: true,
	}
);

export const GroupModel = mongoose.models.Group || mongoose.model<IGroup>('Group', GroupSchema);
