'use client';

import { AmountDisplay } from '@/components/molecules/AmountDisplay/AmountDisplay';
import { FormField } from '@/components/molecules/FormField/FormField';
import { UserCard } from '@/components/molecules/UserCard/UserCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Receipt } from 'lucide-react';
import { useEffect, useState } from 'react';

export interface Member {
	_id?: string;
	id?: string;
	nameTag?: string;
	name?: string;
	email?: string;
	photoURL?: string;
}

interface ExpenseFormProps {
	groupId: string;
	members: Member[];
	currency?: string;
	onSuccess?: () => void;
}

type SplitType = 'equal' | 'amount' | 'percentage';

interface Split {
	userId: string;
	amount: number;
	percentage?: number;
}

export function ExpenseForm({ groupId, members, currency = 'USD', onSuccess }: ExpenseFormProps) {
	const [open, setOpen] = useState(false);
	const [description, setDescription] = useState('');
	const [amount, setAmount] = useState('');
	const [category, setCategory] = useState('general');
	const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
	const [splitType, setSplitType] = useState<SplitType>('equal');
	const [paidBy, setPaidBy] = useState('');
	const [splits, setSplits] = useState<Split[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState('');

	useEffect(() => {
		if (members.length > 0 && !paidBy) {
			setPaidBy(members[0]._id?.toString() || members[0].id || '');
		}
	}, [members, paidBy]);

	useEffect(() => {
		if (splitType === 'equal' && amount && members.length > 0) {
			const totalAmount = parseFloat(amount);
			if (!isNaN(totalAmount)) {
				const equalAmount = totalAmount / members.length;
				setSplits(
					members.map((m) => ({
						userId: m._id?.toString() || m.id || '',
						amount: equalAmount,
					}))
				);
			}
		} else if (splitType === 'amount') {
			// User will manually set amounts
			setSplits(
				members.map((m) => ({
					userId: m._id?.toString() || m.id || '',
					amount: 0,
				}))
			);
		} else if (splitType === 'percentage') {
			// User will manually set percentages
			setSplits(
				members.map((m) => ({
					userId: m._id?.toString() || m.id || '',
					amount: 0,
					percentage: 0,
				}))
			);
		}
	}, [splitType, amount, members]);

	const updateSplitAmount = (userId: string, value: string) => {
		const numValue = parseFloat(value) || 0;
		setSplits((prev) =>
			prev.map((split) => (split.userId === userId ? { ...split, amount: numValue } : split))
		);
	};

	const updateSplitPercentage = (userId: string, value: string) => {
		const numValue = parseFloat(value) || 0;
		const totalAmount = parseFloat(amount) || 0;
		setSplits((prev) =>
			prev.map((split) =>
				split.userId === userId
					? { ...split, percentage: numValue, amount: (totalAmount * numValue) / 100 }
					: split
			)
		);
	};

	const validateSplits = (): boolean => {
		const totalAmount = parseFloat(amount);
		if (isNaN(totalAmount) || totalAmount <= 0) {
			setError('Amount must be a positive number');
			return false;
		}

		const splitTotal = splits.reduce((sum, split) => sum + split.amount, 0);
		const tolerance = 0.01;

		if (Math.abs(splitTotal - totalAmount) > tolerance) {
			setError(
				`Split total (${splitTotal.toFixed(2)}) must equal expense amount (${totalAmount.toFixed(
					2
				)})`
			);
			return false;
		}

		if (splits.some((split) => split.amount < 0)) {
			setError('Split amounts cannot be negative');
			return false;
		}

		return true;
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError('');

		if (!description || !amount || !paidBy) {
			setError('Please fill in all required fields');
			return;
		}

		if (!validateSplits()) {
			return;
		}

		try {
			setLoading(true);
			const response = await fetch('/api/expenses', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					groupId,
					amount: parseFloat(amount),
					currency,
					description,
					category: category || undefined,
					date,
					splits: splits.map((split) => ({
						userId: split.userId,
						amount: split.amount,
						percentage: split.percentage,
					})),
				}),
			});

			if (!response.ok) {
				const data = await response.json();
				throw new Error(data.error || 'Failed to create expense');
			}

			// Reset form
			setDescription('');
			setAmount('');
			setCategory('');
			setDate(new Date().toISOString().split('T')[0]);
			setOpen(false);
			onSuccess?.();
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Failed to create expense');
		} finally {
			setLoading(false);
		}
	};

	const totalSplit = splits.reduce((sum, split) => sum + split.amount, 0);
	const totalAmount = parseFloat(amount) || 0;
	const difference = totalAmount - totalSplit;

	return (
		<>
			<Button onClick={() => setOpen(true)} className='gap-2'>
				<Receipt className='h-4 w-4' />
				Add Expense
			</Button>

			<Dialog open={open} onOpenChange={setOpen}>
				<DialogContent className='max-w-2xl max-h-[90vh] overflow-y-auto'>
					<form onSubmit={handleSubmit}>
						<DialogHeader>
							<DialogTitle>Add Expense</DialogTitle>
						</DialogHeader>
						<div className='space-y-4 py-4'>
							<FormField
								label='Description'
								name='description'
								value={description}
								onChange={(e) => setDescription(e.target.value)}
								required
							/>

							<div className='grid grid-cols-2 gap-4'>
								<FormField
									label='Amount'
									name='amount'
									type='number'
									value={amount}
									onChange={(e) => setAmount(e.target.value)}
									placeholder='0.00'
									step='0.01'
									min='0'
									required
								/>

								<div className='space-y-2'>
									<Label htmlFor='date'>Date</Label>
									<Input
										id='date'
										type='date'
										value={date}
										onChange={(e) => setDate(e.target.value)}
										required
									/>
								</div>
							</div>

							<div className='space-y-2'>
								<Label htmlFor='category'>Category</Label>
								<select
									id='category'
									className='flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm'
									value={category}
									onChange={(e) => setCategory(e.target.value)}
								>
									<option value='general'>General</option>
									<option value='food'>Food & Dining</option>
									<option value='travel'>Travel</option>
									<option value='shopping'>Shopping</option>
									<option value='bills'>Bills & Utilities</option>
									<option value='rent'>Rent</option>
									<option value='entertainment'>Entertainment</option>
									<option value='groceries'>Groceries</option>
									<option value='health'>Health & Wellness</option>
									<option value='other'>Other</option>
								</select>
							</div>

							<div className='space-y-2'>
								<Label htmlFor='paidBy'>Paid By</Label>
								<select
									id='paidBy'
									className='flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm'
									value={paidBy}
									onChange={(e) => setPaidBy(e.target.value)}
									required
								>
									{members.map((member) => (
										<option key={member._id || member.id} value={member._id || member.id}>
											{member.nameTag || 'Unknown user'}
										</option>
									))}
								</select>
							</div>

							<div className='space-y-2'>
								<Label htmlFor='splitType'>Split Type</Label>
								<select
									id='splitType'
									className='flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm'
									value={splitType}
									onChange={(e) => setSplitType(e.target.value as SplitType)}
								>
									<option value='equal'>Equal Split</option>
									<option value='amount'>Split by Amount</option>
									<option value='percentage'>Split by Percentage</option>
								</select>
							</div>

							<div className='space-y-3 border-t pt-4'>
								<Label>Splits</Label>
								{splits.map((split) => {
									const member = members.find((m) => (m._id?.toString() || m.id) === split.userId);
									return (
										<div key={split.userId} className='flex items-center gap-4 p-3 border rounded'>
											<div className='flex-1'>
												<UserCard
													nameTag={member?.nameTag}
													name={member?.name}
													photoURL={member?.photoURL}
												/>
											</div>
											{splitType === 'equal' && (
												<div className='text-right'>
													<AmountDisplay amount={split.amount} currency={currency} />
												</div>
											)}
											{splitType === 'amount' && (
												<Input
													type='number'
													step='0.01'
													min='0'
													value={split.amount || ''}
													onChange={(e) => updateSplitAmount(split.userId, e.target.value)}
													className='w-32'
													placeholder='0.00'
												/>
											)}
											{splitType === 'percentage' && (
												<div className='flex gap-2 items-center'>
													<Input
														type='number'
														step='0.1'
														min='0'
														max='100'
														value={split.percentage || ''}
														onChange={(e) => updateSplitPercentage(split.userId, e.target.value)}
														className='w-24'
														placeholder='0%'
													/>
													<span className='text-sm text-muted-foreground w-24 text-right'>
														<AmountDisplay amount={split.amount} currency={currency} />
													</span>
												</div>
											)}
										</div>
									);
								})}

								{amount && (
									<div className='flex justify-between items-center pt-2 border-t'>
										<span className='font-medium'>Total Split:</span>
										<div className='flex items-center gap-2'>
											<AmountDisplay amount={totalSplit} currency={currency} />
											{difference !== 0 && (
												<Badge variant={Math.abs(difference) < 0.01 ? 'default' : 'destructive'}>
													{difference > 0 ? '+' : ''}
													<AmountDisplay amount={difference} currency={currency} />
												</Badge>
											)}
										</div>
									</div>
								)}
							</div>

							{error && <p className='text-sm text-destructive'>{error}</p>}
						</div>
						<DialogFooter>
							<Button
								type='button'
								variant='outline'
								onClick={() => setOpen(false)}
								disabled={loading}
							>
								Cancel
							</Button>
							<Button type='submit' disabled={loading}>
								{loading ? 'Creating...' : 'Create Expense'}
							</Button>
						</DialogFooter>
					</form>
				</DialogContent>
			</Dialog>
		</>
	);
}
