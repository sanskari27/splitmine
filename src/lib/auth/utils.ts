'use server';

import { cookies } from 'next/headers';
import { getFirebaseAdmin } from './firebase';

const SESSION_COOKIE_NAME = 'firebase-session';

export async function verifyToken(token: string) {
	try {
		const auth = getFirebaseAdmin();
		const decodedToken = await auth.verifyIdToken(token);
		return decodedToken;
	} catch (error) {
		return null;
	}
}

export async function getCurrentUser() {
	try {
		const cookieStore = await cookies();
		const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

		if (!sessionToken) {
			return null;
		}

		const decodedToken = await verifyToken(sessionToken);
		return decodedToken;
	} catch (error) {
		return null;
	}
}

export async function setSessionCookie(token: string) {
	const cookieStore = await cookies();
	cookieStore.set(SESSION_COOKIE_NAME, token, {
		httpOnly: true,
		secure: process.env.NODE_ENV === 'production',
		sameSite: 'lax',
		maxAge: 60 * 60 * 24 * 7, // 7 days
	});
}

export async function clearSessionCookie() {
	const cookieStore = await cookies();
	cookieStore.delete(SESSION_COOKIE_NAME);
}
