'use client';

import { ExpenseForm, type Member } from '@/components/organisms/ExpenseForm/ExpenseForm';
import { InviteUserModal } from '@/components/organisms/InviteUserModal/InviteUserModal';
import { Button } from '@/components/ui/button';
import { UserPlus } from 'lucide-react';
import { useState } from 'react';

interface GroupDetailClientProps {
	groupId: string;
	members: Member[];
	currency: string;
}

export function GroupDetailClient({ groupId, members, currency }: GroupDetailClientProps) {
	const [showInviteModal, setShowInviteModal] = useState(false);

	return (
		<div className='flex gap-2'>
			<ExpenseForm groupId={groupId} members={members} currency={currency} />
			<Button onClick={() => setShowInviteModal(true)}>
				<UserPlus className='h-4 w-4 mr-2' />
				Invite Member
			</Button>
			<InviteUserModal
				open={showInviteModal}
				onOpenChange={setShowInviteModal}
				groupId={groupId}
				onSuccess={() => {
					window.location.reload();
				}}
			/>
		</div>
	);
}
