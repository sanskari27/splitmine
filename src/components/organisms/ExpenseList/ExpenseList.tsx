'use client';

import { AmountDisplay } from '@/components/molecules/AmountDisplay/AmountDisplay';
import { UserCard } from '@/components/molecules/UserCard/UserCard';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Filter, Search } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Expense {
	id: string;
	description: string;
	amount: number;
	currency: string;
	paidBy: {
		nameTag?: string;
		name?: string;
		photoURL?: string;
	};
	splits: Array<{
		user: {
			nameTag?: string;
			name?: string;
			photoURL?: string;
		};
		amount: number;
	}>;
	date: string;
	category?: string;
}

interface ExpenseListProps {
	groupId?: string;
	onExpenseAdded?: () => void;
}

export function ExpenseList({ groupId, onExpenseAdded }: ExpenseListProps) {
	const [expenses, setExpenses] = useState<Expense[]>([]);
	const [loading, setLoading] = useState(true);
	const [searchQuery, setSearchQuery] = useState('');
	const [filterCategory, setFilterCategory] = useState('');

	useEffect(() => {
		if (groupId) {
			void fetchExpenses();
		}
	}, [groupId]);

	useEffect(() => {
		if (onExpenseAdded) {
			const interval = setInterval(() => {
				if (groupId) {
					void fetchExpenses();
				}
			}, 5000);
			return () => clearInterval(interval);
		}
	}, [groupId, onExpenseAdded]);

	const fetchExpenses = async () => {
		if (!groupId) return;
		try {
			const response = await fetch(`/api/expenses?groupId=${groupId}`);
			if (response.ok) {
				const data = await response.json();
				setExpenses(data.expenses || []);
			}
		} catch (error) {
			console.error('Failed to fetch expenses:', error);
		} finally {
			setLoading(false);
		}
	};

	const filteredExpenses = expenses.filter((expense) => {
		const matchesSearch =
			expense.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
			expense.paidBy?.nameTag?.toLowerCase().includes(searchQuery.toLowerCase());
		const matchesCategory = !filterCategory || expense.category === filterCategory;
		return matchesSearch && matchesCategory;
	});

	const categories = Array.from(new Set(expenses.map((e) => e.category).filter(Boolean)));

	if (loading) {
		return (
			<Card>
				<CardHeader>
					<CardTitle>Expenses</CardTitle>
				</CardHeader>
				<CardContent>
					<div className='text-sm text-muted-foreground'>Loading expenses...</div>
				</CardContent>
			</Card>
		);
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle>Expenses</CardTitle>
			</CardHeader>
			<CardContent className='space-y-4'>
				<div className='flex gap-2'>
					<div className='relative flex-1'>
						<Search className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground' />
						<Input
							placeholder='Search expenses...'
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							className='pl-9'
						/>
					</div>
					{categories.length > 0 && (
						<div className='relative'>
							<Filter className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none' />
							<select
								className='flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm pl-9 appearance-none'
								value={filterCategory}
								onChange={(e) => setFilterCategory(e.target.value)}
							>
								<option value=''>All Categories</option>
								{categories.map((cat) => (
									<option key={cat} value={cat}>
										{cat}
									</option>
								))}
							</select>
						</div>
					)}
				</div>

				{filteredExpenses.length === 0 ? (
					<p className='text-sm text-muted-foreground text-center py-8'>
						{expenses.length === 0 ? 'No expenses yet' : 'No expenses match your filters'}
					</p>
				) : (
					<div className='space-y-4'>
						{filteredExpenses.map((expense) => (
							<div
								key={expense.id}
								className='border-b pb-4 last:border-0 last:pb-0 hover:bg-accent/30 rounded-lg p-3 -mx-3 transition-colors'
							>
								<div className='flex justify-between items-start mb-2'>
									<div className='flex-1'>
										<div className='flex items-center gap-2 mb-1'>
											<p className='font-semibold'>{expense.description}</p>
											{expense.category && (
												<Badge variant='secondary' className='text-xs'>
													{expense.category}
												</Badge>
											)}
										</div>
										<p className='text-sm text-muted-foreground'>
											Paid by {expense.paidBy?.nameTag || 'Unknown user'} on{' '}
											{new Date(expense.date).toLocaleDateString()}
										</p>
									</div>
									<AmountDisplay
										amount={expense.amount}
										currency={expense.currency}
										className='text-lg font-semibold'
									/>
								</div>
								<div className='mt-3 space-y-2 pt-2 border-t'>
									<p className='text-xs font-medium text-muted-foreground uppercase tracking-wide'>
										Split among:
									</p>
									{expense.splits.map((split, idx) => (
										<div
											key={idx}
											className='flex justify-between items-center text-sm bg-muted/50 rounded p-2'
										>
											<UserCard
												nameTag={split.user?.nameTag}
												name={split.user?.name}
												photoURL={split.user?.photoURL}
												className='text-sm'
											/>
											<AmountDisplay amount={split.amount} currency={expense.currency} />
										</div>
									))}
								</div>
							</div>
						))}
					</div>
				)}
			</CardContent>
		</Card>
	);
}
