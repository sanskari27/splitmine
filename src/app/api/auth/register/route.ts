import { setSessionCookie, verifyToken } from '@/lib/auth/utils';
import connectDB from '@/lib/db/connect';
import { createUser, getUserByFirebaseUid } from '@/lib/repos/user.repo';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const registerSchema = z.object({
	idToken: z.string().min(1),
});

export async function POST(request: NextRequest) {
	try {
		await connectDB();

		const body = await request.json();
		const { idToken } = registerSchema.parse(body);

		// Verify Firebase ID token
		const decodedToken = await verifyToken(idToken);
		if (!decodedToken) {
			return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
		}

		// Check if user already exists
		const existingUser = await getUserByFirebaseUid(decodedToken.uid);
		if (existingUser) {
			return NextResponse.json({ error: 'User already exists' }, { status: 400 });
		}

		// Create new user
		const user = await createUser({
			firebaseUid: decodedToken.uid,
			email: decodedToken.email || '',
			name: decodedToken.name,
			photoURL: decodedToken.picture,
			phoneNumber: decodedToken.phone_number,
		});

		// Set session cookie
		await setSessionCookie(idToken);

		return NextResponse.json({
			user: {
				id: user._id,
				email: user.email,
				name: user.name,
				photoURL: user.photoURL,
				nameTag: user.nameTag,
			},
		});
	} catch (error) {
		if (error instanceof z.ZodError) {
			return NextResponse.json(
				{ error: 'Invalid request data', details: error.errors },
				{ status: 400 }
			);
		}
		console.error('Registration error:', error);
		return NextResponse.json({ error: 'Registration failed' }, { status: 500 });
	}
}
