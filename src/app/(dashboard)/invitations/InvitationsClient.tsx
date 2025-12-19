'use client';

import { InvitationCard } from '@/components/molecules/InvitationCard/InvitationCard';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface Invitation {
	id: string;
	inviter: {
		nameTag?: string;
		name?: string;
		email?: string;
		photoURL?: string;
	};
	group: {
		name: string;
	};
	status: string;
	createdAt: string;
}

interface InvitationsClientProps {
	invitations: Invitation[];
}

export function InvitationsClient({ invitations }: InvitationsClientProps) {
	const router = useRouter();
	const [localInvitations, setLocalInvitations] = useState(invitations);

	const handleAccept = async (invitationId: string) => {
		try {
			const response = await fetch(`/api/invitations/${invitationId}/accept`, {
				method: 'POST',
			});

			if (response.ok) {
				setLocalInvitations((prev) => prev.filter((inv) => inv.id !== invitationId));
				router.refresh();
			}
		} catch (error) {
			console.error('Failed to accept invitation:', error);
		}
	};

	const handleDecline = async (invitationId: string) => {
		try {
			const response = await fetch(`/api/invitations/${invitationId}/decline`, {
				method: 'POST',
			});

			if (response.ok) {
				setLocalInvitations((prev) => prev.filter((inv) => inv.id !== invitationId));
				router.refresh();
			}
		} catch (error) {
			console.error('Failed to decline invitation:', error);
		}
	};

	return (
		<>
			{localInvitations.map((invitation) => (
				<InvitationCard
					key={invitation.id}
					id={invitation.id}
					inviter={invitation.inviter}
					group={invitation.group}
					status={invitation.status}
					onAccept={() => void handleAccept(invitation.id)}
					onDecline={() => void handleDecline(invitation.id)}
				/>
			))}
		</>
	);
}
