import { getCurrentUser } from '@/lib/auth/utils';
import connectDB from '@/lib/db/connect';
import { getUserByFirebaseUid } from '@/lib/repos/user.repo';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
	try {
		await connectDB();

		const decodedToken = await getCurrentUser();
		if (!decodedToken) {
			return NextResponse.json({ user: null }, { status: 200 });
		}

		const user = await getUserByFirebaseUid(decodedToken.uid);
		if (!user) {
			return NextResponse.json({ user: null }, { status: 200 });
		}

		return NextResponse.json({
			user: {
				id: user._id,
				email: user.email,
				name: user.name,
				photoURL: user.photoURL,
				nameTag: user.nameTag,
				nameTagName: user.nameTagName,
				nameTagNumber: user.nameTagNumber,
			},
		});
	} catch (error) {
		console.error('Session error:', error);
		return NextResponse.json({ user: null }, { status: 200 });
	}
}
