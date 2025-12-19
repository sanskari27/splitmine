'use client';

import { ActivityFeed } from '@/components/organisms/ActivityFeed/ActivityFeed';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

interface Group {
	id: string;
	name: string;
}

interface ActivityClientProps {
	groups: Group[];
}

export function ActivityClient({ groups }: ActivityClientProps) {
	const [selectedGroupId, setSelectedGroupId] = useState<string>(groups[0]?.id || '');

	return (
		<>
			<div className='flex gap-2 flex-wrap mb-4'>
				{groups.map((group) => (
					<Button
						key={group.id}
						variant={selectedGroupId === group.id ? 'default' : 'outline'}
						onClick={() => setSelectedGroupId(group.id)}
					>
						{group.name}
					</Button>
				))}
			</div>

			{selectedGroupId && <ActivityFeed groupId={selectedGroupId} />}
		</>
	);
}
