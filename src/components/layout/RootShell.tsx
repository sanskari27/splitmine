'use client';

import { Navigation } from '@/components/organisms/Navigation/Navigation';
import { NotificationPanel } from '@/components/organisms/NotificationPanel/NotificationPanel';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React from 'react';

const authRoutes = ['/login', '/register', '/verify'];

type RootShellProps = {
	children: React.ReactNode;
};

export function RootShell({ children }: RootShellProps) {
	const pathname = usePathname();

	const hideHeader = authRoutes.some((route) => pathname.startsWith(route));

	return (
		<div className='flex min-h-screen flex-col bg-background'>
			{!hideHeader && (
				<header className='sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60'>
					<div className='container flex h-14 items-center justify-between px-4'>
						<Link href='/dashboard' className='text-xl font-bold tracking-tight'>
							Splitmine
						</Link>
						<div className='flex items-center gap-2'>
							<Navigation />
							<NotificationPanel />
						</div>
					</div>
				</header>
			)}
			<main className='flex-1 container pt-6'>{children}</main>
		</div>
	);
}

