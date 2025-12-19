'use client';

import { UserCard } from '@/components/molecules/UserCard/UserCard';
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
import { useState } from 'react';

interface InviteUserModalProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	groupId: string;
	onSuccess?: () => void;
}

export function InviteUserModal({ open, onOpenChange, groupId, onSuccess }: InviteUserModalProps) {
	const [nameTag, setNameTag] = useState('');
	const [searchResults, setSearchResults] = useState<
		{
			id: string;
			nameTag?: string;
			name?: string;
			email?: string;
			photoURL?: string;
		}[]
	>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState('');

	const handleSearchNameTag = async (query: string) => {
		if (query.length < 1) {
			setSearchResults([]);
			return;
		}
		try {
			const response = await fetch(`/api/users/search?q=${encodeURIComponent(query)}`);
			if (response.ok) {
				const data = await response.json();
				setSearchResults(data.users || []);
			}
		} catch (error) {
			console.error('Failed to search users:', error);
		}
	};

	const handleInvite = async (userNameTag: string) => {
		try {
			setLoading(true);
			setError('');
			const response = await fetch(`/api/groups/${groupId}/invite`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ nameTag: userNameTag }),
			});

			if (!response.ok) {
				const data = await response.json();
				throw new Error(data.error || 'Failed to invite user');
			}

			setNameTag('');
			setSearchResults([]);
			onOpenChange(false);
			onSuccess?.();
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Failed to invite user');
		} finally {
			setLoading(false);
		}
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Invite Member</DialogTitle>
				</DialogHeader>
				<div className='space-y-4 py-4'>
					<div className='space-y-2'>
						<Label htmlFor='nameTag'>Search by Name Tag</Label>
						<Input
							id='nameTag'
							value={nameTag}
							onChange={(e) => {
								setNameTag(e.target.value);
								void handleSearchNameTag(e.target.value);
							}}
							placeholder='e.g., john#1234'
						/>
					</div>
					{searchResults.length > 0 && (
						<div className='space-y-2 max-h-60 overflow-y-auto'>
							{searchResults.map((user) => (
								<div
									key={user.id}
									className='flex items-center justify-between p-2 border rounded cursor-pointer hover:bg-accent'
									onClick={() => void handleInvite(user.nameTag)}
								>
									<UserCard
										nameTag={user.nameTag}
										name={user.name}
										email={user.email}
										photoURL={user.photoURL}
									/>
									<Button
										size='sm'
										onClick={(e) => {
											e.stopPropagation();
											void handleInvite(user.nameTag);
										}}
										disabled={loading}
									>
										Invite
									</Button>
								</div>
							))}
						</div>
					)}
					{error && <p className='text-sm text-destructive'>{error}</p>}
				</div>
				<DialogFooter>
					<Button variant='outline' onClick={() => onOpenChange(false)} disabled={loading}>
						Cancel
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
