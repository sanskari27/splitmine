import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface UserCardProps {
	nameTag?: string;
	name?: string;
	email?: string;
	photoURL?: string;
	className?: string;
}

export function UserCard({ nameTag, name, email, photoURL, className }: UserCardProps) {
	return (
		<div className={`flex items-center gap-3 ${className || ''}`}>
			<Avatar>
				<AvatarImage src={photoURL} />
				<AvatarFallback>{nameTag?.[0] || 'U'}</AvatarFallback>
			</Avatar>
			<div>
				<p className='font-medium'>{nameTag || 'Unknown user'}</p>
				{email && <p className='text-sm text-muted-foreground'>{email}</p>}
			</div>
		</div>
	);
}
