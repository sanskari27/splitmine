import Link from 'next/link';
import { ReactNode } from 'react';

interface AuthLayoutProps {
	children: ReactNode;
	title?: string;
	subtitle?: string;
}

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
	return (
		<div className='min-h-screen flex items-center justify-center bg-background p-4'>
			<div className='w-full max-w-md space-y-6'>
				<div className='text-center space-y-2'>
					<Link href='/' className='text-2xl font-bold'>
						Splitmine
					</Link>
					{title && <h1 className='text-2xl font-semibold'>{title}</h1>}
					{subtitle && <p className='text-muted-foreground'>{subtitle}</p>}
				</div>
				{children}
			</div>
		</div>
	);
}
