import { getCurrentUser } from '@/lib/auth/utils';
import connectDB from '@/lib/db/connect';
import { createActivity } from '@/lib/repos/activity.repo';
import { isUserMemberOfGroup } from '@/lib/repos/group.repo';
import { createSettlement, getSettlementsByGroupId } from '@/lib/repos/settlement.repo';
import { getUserByFirebaseUid } from '@/lib/repos/user.repo';
import { Types } from 'mongoose';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const createSettlementSchema = z.object({
	groupId: z.string().min(1),
	fromUserId: z.string().min(1),
	toUserId: z.string().min(1),
	amount: z.number().positive(),
	currency: z.string().length(3).optional(),
	description: z.string().max(200).optional(),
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

		const { searchParams } = new URL(request.url);
		const groupId = searchParams.get('groupId');

		if (!groupId) {
			return NextResponse.json({ error: 'groupId is required' }, { status: 400 });
		}

		// Ensure the user belongs to this group
		const isMember = await isUserMemberOfGroup(groupId, user._id.toString());
		if (!isMember) {
			return NextResponse.json({ error: 'Access denied' }, { status: 403 });
		}

		const settlements = await getSettlementsByGroupId(groupId);
		return NextResponse.json({ settlements });
	} catch (error) {
		console.error('Get settlements error:', error);
		return NextResponse.json({ error: 'Failed to fetch settlements' }, { status: 500 });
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
		const parsed = createSettlementSchema.parse(body);

		// User must be part of the settlement
		if (parsed.fromUserId !== user._id.toString() && parsed.toUserId !== user._id.toString()) {
			return NextResponse.json({ error: 'You must be part of the settlement' }, { status: 403 });
		}

		// Ensure the user belongs to this group
		const isMember = await isUserMemberOfGroup(parsed.groupId, user._id.toString());
		if (!isMember) {
			return NextResponse.json({ error: 'Access denied' }, { status: 403 });
		}

		const settlement = await createSettlement({
			group: new Types.ObjectId(parsed.groupId),
			fromUser: new Types.ObjectId(parsed.fromUserId),
			toUser: new Types.ObjectId(parsed.toUserId),
			amount: parsed.amount,
			currency: parsed.currency,
			description: parsed.description,
			settledAt: new Date(),
		});

		// Create activity entry
		await createActivity({
			group: new Types.ObjectId(parsed.groupId),
			user: new Types.ObjectId(user._id.toString()),
			type: 'settlement_added',
			description: `Settlement added for ${parsed.amount.toFixed(2)} ${
				parsed.currency || ''
			}`.trim(),
			metadata: {
				settlementId: settlement._id.toString(),
				fromUserId: parsed.fromUserId,
				toUserId: parsed.toUserId,
			},
		});

		return NextResponse.json({ settlement });
	} catch (error) {
		if (error instanceof z.ZodError) {
			return NextResponse.json(
				{ error: 'Invalid request data', details: error.errors },
				{ status: 400 }
			);
		}
		console.error('Create settlement error:', error);
		return NextResponse.json({ error: 'Failed to create settlement' }, { status: 500 });
	}
}
