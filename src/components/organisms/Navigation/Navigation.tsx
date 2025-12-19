'use client';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Bell, Home, LogOut, Receipt, Users } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function Navigation() {
	const pathname = usePathname();

	const navItems = [
		{ href: '/dashboard', label: 'Dashboard', icon: Home },
		{ href: '/groups', label: 'Groups', icon: Users },
		{ href: '/expenses', label: 'Expenses', icon: Receipt },
		{ href: '/activity', label: 'Activity', icon: Bell },
	];

	const handleLogout = async () => {
		try {
			await fetch('/api/auth/logout', { method: 'POST' });
			window.location.href = '/login';
		} catch (error) {
			console.error('Logout failed:', error);
		}
	};

	return (
		<nav className='flex items-center gap-2'>
			{navItems.map((item) => {
				const Icon = item.icon;
				const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
				return (
					<Link key={item.href} href={item.href}>
						<Button
							variant={isActive ? 'default' : 'ghost'}
							size='sm'
							className={cn(
								'flex items-center gap-2',
								isActive && 'bg-primary text-primary-foreground'
							)}
						>
							<Icon className='h-4 w-4' />
							<span className='hidden md:inline'>{item.label}</span>
						</Button>
					</Link>
				);
			})}
			<Button
				variant='ghost'
				size='sm'
				onClick={() => void handleLogout()}
				className='flex items-center gap-2'
			>
				<LogOut className='h-4 w-4' />
				<span className='hidden md:inline'>Sign Out</span>
			</Button>
		</nav>
	);
}
