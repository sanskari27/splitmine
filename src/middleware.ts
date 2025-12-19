import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

// Routes that never require auth (UI)
const publicRoutes = ['/', '/login', '/register', '/verify'];

// Auth pages – if user is already logged in, we redirect them away from these
const authRoutes = ['/login', '/register', '/verify'];

// API routes that must be accessible without session (auth, config, etc.)
const publicApiPrefixes = ['/api/auth', '/api/config'];

export async function middleware(request: NextRequest) {
	const { pathname } = request.nextUrl;

	// Allow static assets and image optimization (also handled by matcher, but extra safety)
	if (
		pathname.startsWith('/_next') ||
		pathname.startsWith('/favicon.ico') ||
		pathname.match(/\.(svg|png|jpg|jpeg|gif|webp)$/)
	) {
		return NextResponse.next();
	}

	console.log('MIDDLEWARE :: pathname', pathname);

	// Allow public API routes (login/register/session/logout, firebase config, etc.)
	if (publicApiPrefixes.some((prefix) => pathname.startsWith(prefix))) {
		return NextResponse.next();
	}

	// For all other API routes, let the route handlers enforce auth themselves
	if (pathname.startsWith('/api')) {
		return NextResponse.next();
	}

	const sessionToken = request.cookies.get('firebase-session')?.value;
	const isAuthenticated = !!sessionToken;

	// Base route: redirect based on auth status
	if (pathname === '/') {
		const target = isAuthenticated ? '/dashboard' : '/login';
		return NextResponse.redirect(new URL(target, request.url));
	}

	// Public UI routes
	const isPublicRoute = publicRoutes.some((route) =>
		route === '/' ? pathname === '/' : pathname.startsWith(route)
	);

	// If user is authenticated and hits an auth-only page, send them to dashboard
	const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));
	if (isAuthenticated && isAuthRoute) {
		return NextResponse.redirect(new URL('/dashboard', request.url));
	}

	// Allow all public routes regardless of auth (base route already handled above)
	if (isPublicRoute) {
		return NextResponse.next();
	}

	// Protected routes (everything else that isn't public/API)
	if (!isAuthenticated) {
		return NextResponse.redirect(new URL('/login', request.url));
	}

	return NextResponse.next();
}

export const config = {
	matcher: [
		/*
		 * Match all request paths except for the ones starting with:
		 * - _next/static (static files)
		 * - _next/image (image optimization files)
		 * - favicon.ico (favicon file)
		 * - public folder
		 */
		'/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
	],
};
