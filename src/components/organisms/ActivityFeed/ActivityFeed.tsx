'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useEffect, useState } from 'react';

interface ActivityUser {
	nameTag?: string;
	name?: string;
	photoURL?: string;
}

interface ActivityItem {
	_id: string;
	user: ActivityUser;
	description: string;
	createdAt: string;
}

interface ActivityFeedProps {
	groupId: string;
}

export function ActivityFeed({ groupId }: ActivityFeedProps) {
	const [activities, setActivities] = useState<ActivityItem[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		let isMounted = true;

		async function fetchActivities() {
			try {
				const response = await fetch(`/api/activity?groupId=${groupId}`);
				if (!response.ok) return;
				const data = await response.json();
				if (isMounted) {
					setActivities(data.activities || []);
					setLoading(false);
				}
			} catch (error) {
				console.error('Failed to fetch activities', error);
			} finally {
				if (isMounted) setLoading(false);
			}
		}

		fetchActivities();

		// Basic polling every 20s for now (real-time will come in Phase 6)
		const interval = setInterval(fetchActivities, 20000);
		return () => {
			isMounted = false;
			clearInterval(interval);
		};
	}, [groupId]);

	return (
		<Card>
			<CardHeader>
				<CardTitle>Activity</CardTitle>
			</CardHeader>
			<CardContent>
				{loading ? (
					<p className='text-sm text-muted-foreground'>Loading activity...</p>
				) : activities.length === 0 ? (
					<p className='text-sm text-muted-foreground'>No recent activity</p>
				) : (
					<div className='space-y-3 max-h-80 overflow-y-auto'>
						{activities.map((activity) => (
							<div key={activity._id} className='flex items-start gap-3 text-sm'>
								<Avatar className='h-8 w-8'>
									<AvatarImage src={activity.user.photoURL} />
									<AvatarFallback>{activity.user.nameTag?.[0] || 'U'}</AvatarFallback>
								</Avatar>
								<div>
									<p className='font-medium'>{activity.user.nameTag || 'Unknown user'}</p>
									<p className='text-muted-foreground'>{activity.description}</p>
									<p className='text-xs text-muted-foreground mt-1'>
										{new Date(activity.createdAt).toLocaleString()}
									</p>
								</div>
							</div>
						))}
					</div>
				)}
			</CardContent>
		</Card>
	);
}
