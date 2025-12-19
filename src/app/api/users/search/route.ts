import connectDB from '@/lib/db/connect';
import { searchUsersByNameTag } from '@/lib/repos/user.repo';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
	try {
		await connectDB();

		const { searchParams } = new URL(request.url);
		const query = searchParams.get('q');

		if (!query || query.length < 1) {
			return NextResponse.json({ users: [] });
		}

		const users = await searchUsersByNameTag(query);

		return NextResponse.json({
			users: users.map((user) => ({
				id: user._id,
				nameTag: user.nameTag,
				nameTagName: user.nameTagName,
				nameTagNumber: user.nameTagNumber,
				name: user.name,
				email: user.email,
				photoURL: user.photoURL,
			})),
		});
	} catch (error) {
		console.error('User search error:', error);
		return NextResponse.json({ error: 'Search failed' }, { status: 500 });
	}
}
