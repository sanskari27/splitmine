import mongoose, { Document, Schema, Types } from 'mongoose';

export type InvitationStatus = 'pending' | 'accepted' | 'declined';

export interface IInvitation extends Document {
	inviter: Types.ObjectId;
	invitee: Types.ObjectId;
	group: Types.ObjectId;
	status: InvitationStatus;
	createdAt: Date;
	updatedAt: Date;
}

const InvitationSchema = new Schema<IInvitation>(
	{
		inviter: {
			type: Schema.Types.ObjectId,
			ref: 'User',
			required: true,
		},
		invitee: {
			type: Schema.Types.ObjectId,
			ref: 'User',
			required: true,
			index: true,
		},
		group: {
			type: Schema.Types.ObjectId,
			ref: 'Group',
			required: true,
		},
		status: {
			type: String,
			enum: ['pending', 'accepted', 'declined'],
			default: 'pending',
			index: true,
		},
	},
	{
		timestamps: true,
	}
);

// Compound index to prevent duplicate pending invitations
InvitationSchema.index(
	{ group: 1, invitee: 1, status: 1 },
	{ unique: true, partialFilterExpression: { status: 'pending' } }
);

export const InvitationModel =
	mongoose.models.Invitation || mongoose.model<IInvitation>('Invitation', InvitationSchema);
