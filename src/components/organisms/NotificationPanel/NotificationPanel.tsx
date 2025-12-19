'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Bell } from 'lucide-react';
import { useEffect, useState } from 'react';

interface NotificationInvitation {
	id: string;
	status: string;
}

interface NotificationItem {
	id: string;
	type: string;
	title: string;
	message: string;
	read: boolean;
	createdAt: string;
	invitation?: NotificationInvitation | null;
}

export function NotificationPanel() {
	const [notifications, setNotifications] = useState<NotificationItem[]>([]);
	const [unreadCount, setUnreadCount] = useState(0);
	const [open, setOpen] = useState(false);
	const [loading, setLoading] = useState(true);

	async function fetchNotifications() {
		try {
			const res = await fetch('/api/notifications');
			if (!res.ok) return;
			const data = await res.json();
			setNotifications(data.notifications || []);
			setUnreadCount(data.unreadCount || 0);
		} catch (error) {
			console.error('Failed to fetch notifications', error);
		} finally {
			setLoading(false);
		}
	}

	async function markNotificationRead(notificationId: string) {
		try {
			const res = await fetch(`/api/notifications/${notificationId}/read`, {
				method: 'POST',
			});
			if (!res.ok) return;
			setNotifications((prev) =>
				prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
			);
			setUnreadCount((prev) => Math.max(0, prev - 1));
		} catch (error) {
			console.error('Failed to mark notification as read', error);
		}
	}

	async function handleInvitationAction(
		notification: NotificationItem,
		action: 'accept' | 'decline'
	) {
		if (!notification.invitation) return;

		try {
			const res = await fetch(`/api/invitations/${notification.invitation.id}/${action}`, {
				method: 'POST',
			});
			if (!res.ok) {
				console.error(`Failed to ${action} invitation`);
				return;
			}

			// Mark this notification as read and update local list
			await markNotificationRead(notification.id);

			// Optionally, we could also refetch notifications:
			// await fetchNotifications();
		} catch (error) {
			console.error(`Error while trying to ${action} invitation`, error);
		}
	}

	useEffect(() => {
		let isMounted = true;
		let eventSource: EventSource | null = null;

		(async () => {
			if (!isMounted) return;
			await fetchNotifications();
		})();

		// Use SSE for real-time updates
		if (typeof window !== 'undefined' && 'EventSource' in window) {
			try {
				eventSource = new EventSource('/api/notifications/stream');

				eventSource.onmessage = (event) => {
					if (!isMounted) return;
					const data = JSON.parse(event.data);
					if (data.type === 'notification') {
						void fetchNotifications();
					}
				};

				eventSource.onerror = () => {
					// Fallback to polling if SSE fails
					if (isMounted) {
						const interval = setInterval(() => {
							if (isMounted) {
								void fetchNotifications();
							}
						}, 20000);
						return () => clearInterval(interval);
					}
				};
			} catch (error) {
				console.error('SSE connection failed, falling back to polling:', error);
				// Fallback to polling
				const interval = setInterval(() => {
					if (isMounted) {
						void fetchNotifications();
					}
				}, 20000);
				return () => clearInterval(interval);
			}
		} else {
			// Fallback to polling for browsers without SSE support
			const interval = setInterval(() => {
				if (isMounted) {
					void fetchNotifications();
				}
			}, 20000);
			return () => {
				isMounted = false;
				clearInterval(interval);
			};
		}

		return () => {
			isMounted = false;
			if (eventSource) {
				eventSource.close();
			}
		};
	}, []);

	const handleMarkAllRead = async () => {
		try {
			const res = await fetch('/api/notifications', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ action: 'markAllAsRead' }),
			});
			if (!res.ok) return;
			setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
			setUnreadCount(0);
		} catch (error) {
			console.error('Failed to mark notifications as read', error);
		}
	};

	return (
		<>
			<Button
				variant='ghost'
				className='relative h-10 w-10 rounded-full p-0'
				onClick={() => setOpen(true)}
				aria-label='Open notifications'
			>
				<Bell className='h-5 w-5' />
				{unreadCount > 0 && (
					<Badge
						variant='destructive'
						className='absolute -right-1 -top-1 h-5 min-w-[1.25rem] justify-center px-1 text-[0.65rem]'
					>
						{unreadCount > 9 ? '9+' : unreadCount}
					</Badge>
				)}
			</Button>

			<Dialog open={open} onOpenChange={setOpen}>
				<DialogContent className='max-w-md'>
					<DialogHeader>
						<DialogTitle>Notifications</DialogTitle>
					</DialogHeader>
					<div className='flex items-center justify-between mb-3 text-xs text-muted-foreground'>
						<span>{unreadCount} unread</span>
						<Button
							variant='ghost'
							size='sm'
							onClick={() => void handleMarkAllRead()}
							className='h-auto px-1 py-0'
						>
							Mark all as read
						</Button>
					</div>
					<div className='max-h-80 space-y-2 overflow-y-auto text-sm'>
						{loading ? (
							<p className='text-muted-foreground'>Loading notifications...</p>
						) : notifications.length === 0 ? (
							<p className='text-muted-foreground'>No notifications yet</p>
						) : (
							notifications.map((n) => (
								<div
									key={n.id}
									className={`rounded-md border p-2 space-y-2 ${
										n.read ? 'bg-background' : 'bg-accent/40'
									}`}
								>
									<div>
										<p className='font-medium'>{n.title}</p>
										<p className='text-muted-foreground'>{n.message}</p>
										<p className='mt-1 text-[10px] uppercase text-muted-foreground'>
											{new Date(n.createdAt).toLocaleString()}
										</p>
									</div>

									{n.type === 'invitation_received' &&
										n.invitation &&
										n.invitation.status === 'pending' && (
											<div className='flex justify-end gap-2'>
												<Button
													variant='outline'
													size='xs'
													onClick={() => void handleInvitationAction(n, 'decline')}
												>
													Decline
												</Button>
												<Button
													variant='default'
													size='xs'
													onClick={() => void handleInvitationAction(n, 'accept')}
												>
													Accept
												</Button>
											</div>
										)}
								</div>
							))
						)}
					</div>
				</DialogContent>
			</Dialog>
		</>
	);
}
