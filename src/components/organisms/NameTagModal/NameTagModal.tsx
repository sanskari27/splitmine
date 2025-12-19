'use client';

import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useState } from 'react';

interface NameTagModalProps {
	open: boolean;
	onSubmit: (nameTagName: string) => Promise<void>;
	loading?: boolean;
}

export function NameTagModal({ open, onSubmit, loading }: NameTagModalProps) {
	const [nameTagName, setNameTagName] = useState('');
	const [error, setError] = useState('');

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError('');

		// Validate name tag
		if (!/^[a-zA-Z0-9]{3,20}$/.test(nameTagName)) {
			setError('Name tag must be 3-20 alphanumeric characters');
			return;
		}

		try {
			await onSubmit(nameTagName);
			setNameTagName('');
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Failed to create name tag');
		}
	};

	return (
		<Dialog open={open}>
			<DialogContent
				className='sm:max-w-[425px]'
				onPointerDownOutside={(e) => e.preventDefault()}
				onEscapeKeyDown={(e) => e.preventDefault()}
			>
				<DialogHeader>
					<DialogTitle>Create Your Name Tag</DialogTitle>
					<DialogDescription>
						Choose a unique name tag to identify yourself. This will be used when others invite you
						to groups.
					</DialogDescription>
				</DialogHeader>
				<form onSubmit={handleSubmit} className='space-y-4'>
					<div className='space-y-2'>
						<Label htmlFor='nameTagName'>Name Tag</Label>
						<Input
							id='nameTagName'
							value={nameTagName}
							onChange={(e) => {
								setNameTagName(e.target.value);
								setError('');
							}}
							placeholder='e.g., john'
							disabled={loading}
							pattern='[a-zA-Z0-9]{3,20}'
							required
						/>
						<p className='text-xs text-muted-foreground'>
							Enter 3-20 alphanumeric characters. A unique number will be added automatically.
						</p>
						{error && <p className='text-sm text-destructive'>{error}</p>}
					</div>
					<Button type='submit' disabled={loading || !nameTagName} className='w-full'>
						{loading ? 'Creating...' : 'Create Name Tag'}
					</Button>
				</form>
			</DialogContent>
		</Dialog>
	);
}
