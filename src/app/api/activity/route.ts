import { getCurrentUser } from '@/lib/auth/utils';
import connectDB from '@/lib/db/connect';
import { getActivitiesByGroupId } from '@/lib/repos/activity.repo';
import { isUserMemberOfGroup } from '@/lib/repos/group.repo';
import { getUserByFirebaseUid } from '@/lib/repos/user.repo';
import { NextRequest, NextResponse } from 'next/server';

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

		const activities = await getActivitiesByGroupId(groupId, 50);

		return NextResponse.json({ activities });
	} catch (error) {
		console.error('Get activity error:', error);
		return NextResponse.json({ error: 'Failed to fetch activity' }, { status: 500 });
	}
}
