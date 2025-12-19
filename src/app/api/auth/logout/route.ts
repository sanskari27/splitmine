import { clearSessionCookie } from '@/lib/auth/utils';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
	try {
		await clearSessionCookie();
		return NextResponse.json({ success: true });
	} catch (error) {
		console.error('Logout error:', error);
		return NextResponse.json({ error: 'Logout failed' }, { status: 500 });
	}
}
