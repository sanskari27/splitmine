'use client';

import { NameTagModal } from '@/components/organisms/NameTagModal/NameTagModal';
import { useNameTag } from '@/lib/hooks/useNameTag';

interface NameTagClientProps {
	user: {
		nameTag?: string;
	};
}

export function NameTagClient({ user }: NameTagClientProps) {
	const { showModal, createNameTag } = useNameTag();

	// Only show modal if user doesn't have a nameTag
	if (user.nameTag) {
		return null;
	}

	return <NameTagModal open={showModal} onSubmit={createNameTag} loading={false} />;
}
