'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useEffect, useMemo, useState } from 'react';

interface Member {
	_id?: string;
	id?: string;
	nameTag?: string;
	name?: string;
}

interface SettlementPanelProps {
	groupId: string;
	currency: string;
	members: Member[];
}

interface SettlementItem {
	_id: string;
	fromUser: Member;
	toUser: Member;
	amount: number;
	currency: string;
	description?: string;
	settledAt: string;
}

export function SettlementPanel({ groupId, currency, members }: SettlementPanelProps) {
	const [settlements, setSettlements] = useState<SettlementItem[]>([]);
	const [loading, setLoading] = useState(true);
	const [open, setOpen] = useState(false);
	const [fromUserId, setFromUserId] = useState('');
	const [toUserId, setToUserId] = useState('');
	const [amount, setAmount] = useState('');
	const [description, setDescription] = useState('');
	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState('');

	const normalizedMembers = useMemo(
		() =>
			members.map((m) => ({
				id: m._id || m.id!,
				label: m.nameTag || 'Unknown user',
			})),
		[members]
	);

	useEffect(() => {
		let isMounted = true;

		async function fetchSettlements() {
			try {
				const response = await fetch(`/api/settlements?groupId=${groupId}`);
				if (!response.ok) return;
				const data = await response.json();
				if (isMounted) {
					setSettlements(data.settlements || []);
					setLoading(false);
				}
			} catch (error) {
				console.error('Failed to fetch settlements', error);
			} finally {
				if (isMounted) setLoading(false);
			}
		}

		fetchSettlements();
		return () => {
			isMounted = false;
		};
	}, [groupId]);

	const resetForm = () => {
		setFromUserId('');
		setToUserId('');
		setAmount('');
		setDescription('');
		setError('');
	};

	const handleCreateSettlement = async (e: React.FormEvent) => {
		e.preventDefault();
		setError('');

		if (!fromUserId || !toUserId || !amount) {
			setError('All fields are required');
			return;
		}

		if (fromUserId === toUserId) {
			setError('From and To users must be different');
			return;
		}

		const numericAmount = Number(amount);
		if (Number.isNaN(numericAmount) || numericAmount <= 0) {
			setError('Amount must be a positive number');
			return;
		}

		try {
			setSubmitting(true);
			const response = await fetch('/api/settlements', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					groupId,
					fromUserId,
					toUserId,
					amount: numericAmount,
					currency,
					description: description || undefined,
				}),
			});

			if (!response.ok) {
				const data = await response.json();
				throw new Error(data.error || 'Failed to create settlement');
			}

			const data = await response.json();
			setSettlements((prev) => [data.settlement, ...prev]);
			setOpen(false);
			resetForm();
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Failed to create settlement');
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<Card>
			<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
				<CardTitle>Settlements</CardTitle>
				<Button size='sm' onClick={() => setOpen(true)}>
					Add
				</Button>
			</CardHeader>
			<CardContent>
				{loading ? (
					<p className='text-sm text-muted-foreground'>Loading settlements...</p>
				) : settlements.length === 0 ? (
					<p className='text-sm text-muted-foreground'>No settlements yet</p>
				) : (
					<div className='space-y-3 max-h-80 overflow-y-auto'>
						{settlements.map((s) => (
							<div key={s._id} className='flex items-center justify-between text-sm'>
								<div>
									<p>
										<span className='font-medium'>{s.fromUser?.nameTag || 'Unknown user'}</span>
										<span className='text-muted-foreground'> paid </span>
										<span className='font-medium'>{s.toUser?.nameTag || 'Unknown user'}</span>
									</p>
									{s.description && (
										<p className='text-xs text-muted-foreground'>{s.description}</p>
									)}
									<p className='text-xs text-muted-foreground mt-1'>
										{new Date(s.settledAt).toLocaleString()}
									</p>
								</div>
								<Badge>
									{s.currency || currency} {s.amount.toFixed(2)}
								</Badge>
							</div>
						))}
					</div>
				)}
			</CardContent>

			<Dialog open={open} onOpenChange={setOpen}>
				<DialogContent>
					<form onSubmit={handleCreateSettlement}>
						<DialogHeader>
							<DialogTitle>Add Settlement</DialogTitle>
						</DialogHeader>
						<div className='space-y-4 py-4'>
							<div className='grid grid-cols-2 gap-4'>
								<div className='space-y-2'>
									<Label htmlFor='fromUser'>From</Label>
									<select
										id='fromUser'
										className='flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm'
										value={fromUserId}
										onChange={(e) => setFromUserId(e.target.value)}
										required
									>
										<option value=''>Select user</option>
										{normalizedMembers.map((m) => (
											<option key={m.id} value={m.id}>
												{m.label}
											</option>
										))}
									</select>
								</div>
								<div className='space-y-2'>
									<Label htmlFor='toUser'>To</Label>
									<select
										id='toUser'
										className='flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm'
										value={toUserId}
										onChange={(e) => setToUserId(e.target.value)}
										required
									>
										<option value=''>Select user</option>
										{normalizedMembers.map((m) => (
											<option key={m.id} value={m.id}>
												{m.label}
											</option>
										))}
									</select>
								</div>
							</div>
							<div className='space-y-2'>
								<Label htmlFor='amount'>Amount</Label>
								<Input
									id='amount'
									value={amount}
									onChange={(e) => setAmount(e.target.value)}
									placeholder='0.00'
									type='number'
									step='0.01'
									min='0'
									required
								/>
							</div>
							<div className='space-y-2'>
								<Label htmlFor='description'>Description (optional)</Label>
								<Input
									id='description'
									value={description}
									onChange={(e) => setDescription(e.target.value)}
									placeholder='e.g. Paid back for dinner'
								/>
							</div>
							{error && <p className='text-sm text-destructive'>{error}</p>}
						</div>
						<DialogFooter>
							<Button
								type='button'
								variant='outline'
								onClick={() => setOpen(false)}
								disabled={submitting}
							>
								Cancel
							</Button>
							<Button type='submit' disabled={submitting}>
								{submitting ? 'Saving...' : 'Save'}
							</Button>
						</DialogFooter>
					</form>
				</DialogContent>
			</Dialog>
		</Card>
	);
}
