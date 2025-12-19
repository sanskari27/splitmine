'use client';

import { AmountDisplay } from '@/components/molecules/AmountDisplay/AmountDisplay';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight } from 'lucide-react';

interface Debt {
	from: string;
	to: string;
	amount: number;
}

interface DebtVisualizationProps {
	debts: Debt[];
	currency: string;
}

export function DebtVisualization({ debts, currency }: DebtVisualizationProps) {
	if (debts.length === 0) {
		return (
			<Card>
				<CardHeader>
					<CardTitle>Debts</CardTitle>
				</CardHeader>
				<CardContent>
					<p className='text-muted-foreground'>No debts - everyone is settled up!</p>
				</CardContent>
			</Card>
		);
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle>Debt Summary</CardTitle>
			</CardHeader>
			<CardContent>
				<div className='space-y-3'>
					{debts.map((debt, index) => (
						<div
							key={index}
							className='flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-all duration-200 hover:shadow-sm'
						>
							<div className='flex items-center gap-3 flex-1 min-w-0'>
								<div className='text-sm font-semibold truncate'>{debt.from}</div>
								<ArrowRight className='h-4 w-4 text-muted-foreground flex-shrink-0' />
								<div className='text-sm font-semibold truncate'>{debt.to}</div>
							</div>
							<Badge variant='outline' className='ml-auto flex-shrink-0 font-semibold'>
								<AmountDisplay amount={debt.amount} currency={currency} />
							</Badge>
						</div>
					))}
				</div>
			</CardContent>
		</Card>
	);
}
