'use client';

import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function CreateGroupForm() {
	const router = useRouter();
	const [open, setOpen] = useState(false);
	const [groupName, setGroupName] = useState('');
	const [groupDescription, setGroupDescription] = useState('');
	const [loading, setLoading] = useState(false);

	const handleCreateGroup = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);
		try {
			const response = await fetch('/api/groups', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					name: groupName,
					description: groupDescription,
					currency: 'USD',
				}),
			});

			if (response.ok) {
				const data = await response.json();
				setOpen(false);
				setGroupName('');
				setGroupDescription('');
				router.push(`/groups/${data.group.id}`);
				router.refresh();
			}
		} catch (error) {
			console.error('Failed to create group:', error);
		} finally {
			setLoading(false);
		}
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<Button>
					<Plus className='h-4 w-4 mr-2' />
					Create Group
				</Button>
			</DialogTrigger>
			<DialogContent>
				<form onSubmit={handleCreateGroup}>
					<DialogHeader>
						<DialogTitle>Create New Group</DialogTitle>
					</DialogHeader>
					<div className='space-y-4 py-4'>
						<div className='space-y-2'>
							<Label htmlFor='name'>Group Name</Label>
							<Input
								id='name'
								value={groupName}
								onChange={(e) => setGroupName(e.target.value)}
								required
							/>
						</div>
						<div className='space-y-2'>
							<Label htmlFor='description'>Description (Optional)</Label>
							<Input
								id='description'
								value={groupDescription}
								onChange={(e) => setGroupDescription(e.target.value)}
							/>
						</div>
					</div>
					<DialogFooter>
						<Button type='button' variant='outline' onClick={() => setOpen(false)}>
							Cancel
						</Button>
						<Button type='submit' disabled={loading}>
							{loading ? 'Creating...' : 'Create'}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
