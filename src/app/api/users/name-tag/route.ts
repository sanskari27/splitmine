import { getCurrentUser } from '@/lib/auth/utils';
import connectDB from '@/lib/db/connect';
import { createNameTag, getUserByFirebaseUid } from '@/lib/repos/user.repo';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const nameTagSchema = z.object({
	nameTagName: z
		.string()
		.regex(/^[a-zA-Z0-9]{3,20}$/, 'Name tag must be 3-20 alphanumeric characters'),
});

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

		if (user.nameTag) {
			return NextResponse.json({ error: 'Name tag already exists' }, { status: 400 });
		}

		const body = await request.json();
		const { nameTagName } = nameTagSchema.parse(body);

		const updatedUser = await createNameTag(user._id.toString(), nameTagName);

		return NextResponse.json({
			nameTag: updatedUser.nameTag,
			nameTagName: updatedUser.nameTagName,
			nameTagNumber: updatedUser.nameTagNumber,
		});
	} catch (error) {
		if (error instanceof z.ZodError) {
			return NextResponse.json(
				{ error: 'Invalid name tag', details: error.errors },
				{ status: 400 }
			);
		}
		console.error('Name tag creation error:', error);
		return NextResponse.json(
			{ error: error instanceof Error ? error.message : 'Failed to create name tag' },
			{ status: 500 }
		);
	}
}
