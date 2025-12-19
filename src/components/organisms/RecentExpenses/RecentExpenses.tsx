import { AmountDisplay } from '@/components/molecules/AmountDisplay/AmountDisplay';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface RecentExpense {
	id: string;
	description: string;
	amount: number;
	currency: string;
	date: string;
	group: string;
	paidBy: string;
}

interface RecentExpensesProps {
	expenses: RecentExpense[];
}

export function RecentExpenses({ expenses }: RecentExpensesProps) {
	return (
		<Card>
			<CardHeader className='flex flex-row items-center justify-between'>
				<CardTitle>Recent Expenses</CardTitle>
				<Link
					href='/expenses'
					className='text-sm text-muted-foreground hover:text-foreground flex items-center gap-1'
				>
					View all
					<ArrowRight className='h-4 w-4' />
				</Link>
			</CardHeader>
			<CardContent>
				{expenses.length === 0 ? (
					<p className='text-sm text-muted-foreground text-center py-4'>No recent expenses</p>
				) : (
					<div className='space-y-4'>
						{expenses.map((expense) => (
							<div key={expense.id} className='flex items-center justify-between'>
								<div className='flex-1'>
									<p className='font-medium text-sm'>{expense.description}</p>
									<p className='text-xs text-muted-foreground'>
										{expense.group} • {new Date(expense.date).toLocaleDateString()}
									</p>
								</div>
								<AmountDisplay amount={expense.amount} currency={expense.currency} />
							</div>
						))}
					</div>
				)}
			</CardContent>
		</Card>
	);
}
