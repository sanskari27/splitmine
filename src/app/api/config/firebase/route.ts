import { getFirebaseClientConfig } from '@/lib/auth/firebase';
import { NextResponse } from 'next/server';

export async function GET() {
	try {
		const config = getFirebaseClientConfig();
		return NextResponse.json({ config });
	} catch (error) {
		console.error('Firebase config error:', error);
		return NextResponse.json({ error: 'Failed to load Firebase configuration' }, { status: 500 });
	}
}
