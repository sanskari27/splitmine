import { RootShell } from '@/components/layout/RootShell';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
	title: 'Splitmine - Split Expenses Easily',
	description: 'A Splitwise-like expense splitting platform',
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang='en'>
			<body className={inter.className}>
				<RootShell>{children}</RootShell>
			</body>
		</html>
	);
}
