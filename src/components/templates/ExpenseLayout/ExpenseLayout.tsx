import { ReactNode } from 'react';

interface ExpenseLayoutProps {
	children: ReactNode;
}

export function ExpenseLayout({ children }: ExpenseLayoutProps) {
	return <div className='min-h-screen bg-background'>{children}</div>;
}
