import { UserModel } from '@/lib/db/models/User';

export interface CreateUserInput {
	firebaseUid: string;
	email: string;
	name?: string;
	photoURL?: string;
	phoneNumber?: string;
}

export interface UpdateUserInput {
	name?: string;
	photoURL?: string;
	phoneNumber?: string;
	nameTag?: string;
	nameTagName?: string;
	nameTagNumber?: number;
}

export async function getActiveUsers() {
	return UserModel.find({}).lean();
}

export async function getUserById(userId: string) {
	return UserModel.findById(userId).lean();
}

export async function getUserByFirebaseUid(firebaseUid: string) {
	return UserModel.findOne({ firebaseUid }).lean();
}

export async function getUserByEmail(email: string) {
	return UserModel.findOne({ email }).lean();
}

export async function createUser(userData: CreateUserInput) {
	return UserModel.create(userData);
}

export async function updateUser(userId: string, updates: UpdateUserInput) {
	return UserModel.findByIdAndUpdate(userId, updates, { new: true }).lean();
}

export async function deleteUser(userId: string) {
	return UserModel.findByIdAndDelete(userId);
}

export async function createNameTag(userId: string, nameTagName: string) {
	// Validate name tag name
	if (!/^[a-zA-Z0-9]{3,20}$/.test(nameTagName)) {
		throw new Error('Name tag name must be 3-20 alphanumeric characters');
	}

	// Generate unique number (check for uniqueness)
	let nameTagNumber = Math.floor(Math.random() * 10000);
	let isUnique = false;
	let attempts = 0;
	const maxAttempts = 100;

	while (!isUnique && attempts < maxAttempts) {
		const existing = await UserModel.findOne({
			nameTagNumber,
			_id: { $ne: userId },
		});
		if (!existing) {
			isUnique = true;
		} else {
			nameTagNumber = Math.floor(Math.random() * 10000);
			attempts++;
		}
	}

	if (!isUnique) {
		throw new Error('Failed to generate unique name tag number');
	}

	const nameTag = `${nameTagName}#${nameTagNumber}`;

	return UserModel.findByIdAndUpdate(
		userId,
		{
			nameTag,
			nameTagName,
			nameTagNumber,
		},
		{ new: true }
	).lean();
}

export async function getUserNameTag(userId: string) {
	const user = (await UserModel.findById(userId)
		.select('nameTag nameTagName nameTagNumber')
		.lean()) as {
		nameTag?: string;
		nameTagName?: string;
		nameTagNumber?: number;
	} | null;
	return user?.nameTag || null;
}

export async function getUserByNameTag(nameTag: string) {
	return UserModel.findOne({ nameTag }).lean();
}

export async function searchUsersByNameTag(query: string) {
	// Search by name tag (partial match)
	return UserModel.find({
		nameTag: { $regex: query, $options: 'i' },
	})
		.select('nameTag nameTagName nameTagNumber email name photoURL')
		.limit(10)
		.lean();
}
