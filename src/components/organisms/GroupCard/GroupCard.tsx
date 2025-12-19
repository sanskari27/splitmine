import { AmountDisplay } from '@/components/molecules/AmountDisplay/AmountDisplay';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

interface GroupCardProps {
	id: string;
	name: string;
	description?: string;
	currency: string;
	members: Array<{
		nameTag?: string;
		name?: string;
		photoURL?: string;
	}>;
	totalDebt?: number;
	className?: string;
}

export function GroupCard({
	id,
	name,
	description,
	currency,
	members,
	totalDebt,
	className,
}: GroupCardProps) {
	return (
		<Link href={`/groups/${id}`}>
			<Card
				className={`cursor-pointer hover:shadow-lg transition-all duration-200 hover:border-primary/50 group ${
					className || ''
				}`}
			>
				<CardHeader className='pb-3'>
					<CardTitle className='text-lg group-hover:text-primary transition-colors'>
						{name}
					</CardTitle>
					{description && <CardDescription className='line-clamp-2'>{description}</CardDescription>}
				</CardHeader>
				<CardContent>
					<div className='flex items-center justify-between mb-3'>
						<div className='flex items-center gap-2'>
							{members.slice(0, 3).map((member, idx) => (
								<Avatar key={idx} className='h-8 w-8 border-2 border-background'>
									<AvatarImage src={member.photoURL} />
									<AvatarFallback className='text-xs'>
										{member.nameTag?.[0] || member.name?.[0] || 'U'}
									</AvatarFallback>
								</Avatar>
							))}
							{members.length > 3 && (
								<Badge variant='secondary' className='ml-1'>
									+{members.length - 3}
								</Badge>
							)}
						</div>
						{totalDebt !== undefined && totalDebt > 0 && (
							<AmountDisplay
								amount={totalDebt}
								currency={currency}
								className='text-sm font-semibold text-destructive'
							/>
						)}
					</div>
					<div className='flex items-center justify-between text-sm'>
						<p className='text-muted-foreground'>
							{members.length} member{members.length !== 1 ? 's' : ''}
						</p>
						<span className='text-muted-foreground'>→</span>
					</div>
				</CardContent>
			</Card>
		</Link>
	);
}
