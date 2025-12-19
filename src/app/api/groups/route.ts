import { getCurrentUser } from '@/lib/auth/utils';
import connectDB from '@/lib/db/connect';
import { createGroup, getGroupsByUserId } from '@/lib/repos/group.repo';
import { getUserByFirebaseUid } from '@/lib/repos/user.repo';
import { Types } from 'mongoose';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const createGroupSchema = z.object({
	name: z.string().min(1).max(100),
	description: z.string().max(500).optional(),
	currency: z.string().length(3).optional(),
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

		const groups = await getGroupsByUserId(user._id.toString());

		return NextResponse.json({
			groups: groups.map((group) => ({
				id: group._id,
				name: group.name,
				description: group.description,
				currency: group.currency,
				members: group.members,
				createdBy: group.createdBy,
				createdAt: group.createdAt,
				updatedAt: group.updatedAt,
			})),
		});
	} catch (error) {
		console.error('Get groups error:', error);
		return NextResponse.json({ error: 'Failed to fetch groups' }, { status: 500 });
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
		const { name, description, currency } = createGroupSchema.parse(body);

		const group = await createGroup({
			name,
			description,
			currency: currency || 'USD',
			members: [new Types.ObjectId(user._id.toString())],
			createdBy: new Types.ObjectId(user._id.toString()),
		});

		return NextResponse.json({
			group: {
				id: group._id,
				name: group.name,
				description: group.description,
				currency: group.currency,
				members: group.members,
				createdBy: group.createdBy,
				createdAt: group.createdAt,
				updatedAt: group.updatedAt,
			},
		});
	} catch (error) {
		if (error instanceof z.ZodError) {
			return NextResponse.json(
				{ error: 'Invalid request data', details: error.errors },
				{ status: 400 }
			);
		}
		console.error('Create group error:', error);
		return NextResponse.json({ error: 'Failed to create group' }, { status: 500 });
	}
}
