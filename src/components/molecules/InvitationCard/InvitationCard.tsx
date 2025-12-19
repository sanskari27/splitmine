import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';

interface InvitationCardProps {
	id: string;
	inviter: {
		nameTag?: string;
		name?: string;
		photoURL?: string;
	};
	group: {
		name: string;
		description?: string;
	};
	status: string;
	onAccept?: () => void;
	onDecline?: () => void;
}

export function InvitationCard({
	inviter,
	group,
	status,
	onAccept,
	onDecline,
}: InvitationCardProps) {
	return (
		<Card>
			<CardHeader>
				<div className='flex items-center gap-3'>
					<Avatar>
						<AvatarImage src={inviter.photoURL} />
						<AvatarFallback>{inviter.nameTag?.[0] || 'U'}</AvatarFallback>
					</Avatar>
					<div>
						<CardTitle className='text-lg'>
							{inviter.nameTag || 'Unknown user'} invited you
						</CardTitle>
						<CardDescription>to join {group.name}</CardDescription>
					</div>
				</div>
			</CardHeader>
			{group.description && (
				<CardContent>
					<p className='text-sm text-muted-foreground'>{group.description}</p>
				</CardContent>
			)}
			<CardFooter className='flex justify-between'>
				<Badge variant={status === 'pending' ? 'default' : 'secondary'}>{status}</Badge>
				{status === 'pending' && (
					<div className='flex gap-2'>
						<Button variant='outline' onClick={onDecline}>
							Decline
						</Button>
						<Button onClick={onAccept}>Accept</Button>
					</div>
				)}
			</CardFooter>
		</Card>
	);
}
