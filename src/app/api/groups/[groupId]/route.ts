import { getCurrentUser } from '@/lib/auth/utils';
import connectDB from '@/lib/db/connect';
import {
	deleteGroup,
	getGroupById,
	isUserMemberOfGroup,
	updateGroup,
} from '@/lib/repos/group.repo';
import { getUserByFirebaseUid } from '@/lib/repos/user.repo';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const updateGroupSchema = z.object({
	name: z.string().min(1).max(100).optional(),
	description: z.string().max(500).optional(),
	currency: z.string().length(3).optional(),
});

export async function GET(request: NextRequest, { params }: { params: { groupId: string } }) {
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

		const group = await getGroupById(params.groupId);
		if (!group) {
			return NextResponse.json({ error: 'Group not found' }, { status: 404 });
		}

		// Check if user is a member
		const isMember = await isUserMemberOfGroup(params.groupId, user._id.toString());
		if (!isMember) {
			return NextResponse.json({ error: 'Access denied' }, { status: 403 });
		}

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
		console.error('Get group error:', error);
		return NextResponse.json({ error: 'Failed to fetch group' }, { status: 500 });
	}
}

export async function PATCH(request: NextRequest, { params }: { params: { groupId: string } }) {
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

		const group = await getGroupById(params.groupId);
		if (!group) {
			return NextResponse.json({ error: 'Group not found' }, { status: 404 });
		}

		// Check if user is a member
		const isMember = await isUserMemberOfGroup(params.groupId, user._id.toString());
		if (!isMember) {
			return NextResponse.json({ error: 'Access denied' }, { status: 403 });
		}

		const body = await request.json();
		const updates = updateGroupSchema.parse(body);

		const updatedGroup = await updateGroup(params.groupId, updates);

		return NextResponse.json({
			group: {
				id: updatedGroup._id,
				name: updatedGroup.name,
				description: updatedGroup.description,
				currency: updatedGroup.currency,
				members: updatedGroup.members,
				createdBy: updatedGroup.createdBy,
				createdAt: updatedGroup.createdAt,
				updatedAt: updatedGroup.updatedAt,
			},
		});
	} catch (error) {
		if (error instanceof z.ZodError) {
			return NextResponse.json(
				{ error: 'Invalid request data', details: error.errors },
				{ status: 400 }
			);
		}
		console.error('Update group error:', error);
		return NextResponse.json({ error: 'Failed to update group' }, { status: 500 });
	}
}

export async function DELETE(request: NextRequest, { params }: { params: { groupId: string } }) {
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

		const group = await getGroupById(params.groupId);
		if (!group) {
			return NextResponse.json({ error: 'Group not found' }, { status: 404 });
		}

		// Only creator can delete group
		if (group.createdBy.toString() !== user._id.toString()) {
			return NextResponse.json({ error: 'Only group creator can delete group' }, { status: 403 });
		}

		await deleteGroup(params.groupId);

		return NextResponse.json({ success: true });
	} catch (error) {
		console.error('Delete group error:', error);
		return NextResponse.json({ error: 'Failed to delete group' }, { status: 500 });
	}
}
