import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
	firebaseUid: string;
	email: string;
	name?: string;
	photoURL?: string;
	phoneNumber?: string;
	nameTag?: string;
	nameTagName?: string;
	nameTagNumber?: number;
	createdAt: Date;
	updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
	{
		firebaseUid: {
			type: String,
			required: true,
			unique: true,
			index: true,
		},
		email: {
			type: String,
			unique: true,
			index: true,
		},
		name: {
			type: String,
		},
		photoURL: {
			type: String,
		},
		phoneNumber: {
			type: String,
			unique: true,
		},
		nameTag: {
			type: String,
			unique: true,
			sparse: true,
			index: true,
		},
		nameTagName: {
			type: String,
		},
		nameTagNumber: {
			type: Number,
			unique: true,
			sparse: true,
			index: true,
		},
	},
	{
		timestamps: true,
	}
);

// Compound index for name tag uniqueness
UserSchema.index({ nameTagName: 1, nameTagNumber: 1 }, { unique: true, sparse: true });

export const UserModel = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
