import { ReactNode } from 'react';

interface GroupLayoutProps {
	children: ReactNode;
}

export function GroupLayout({ children }: GroupLayoutProps) {
	return <div className='min-h-screen bg-background'>{children}</div>;
}
