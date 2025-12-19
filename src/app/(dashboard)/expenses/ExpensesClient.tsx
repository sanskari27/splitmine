'use client';

import { ExpenseForm, type Member } from '@/components/organisms/ExpenseForm/ExpenseForm';
import { ExpenseList } from '@/components/organisms/ExpenseList/ExpenseList';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useState } from 'react';

interface Group {
	id: string;
	name: string;
	currency: string;
	members: Member[];
}

interface ExpensesClientProps {
	groups: Group[];
}

export function ExpensesClient({ groups }: ExpensesClientProps) {
	const [selectedGroupId, setSelectedGroupId] = useState<string>(groups[0]?.id || '');

	const selectedGroup = groups.find((g) => g.id === selectedGroupId);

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

			{selectedGroup && (
				<>
					<Card>
						<CardHeader className='flex flex-row items-center justify-between'>
							<CardTitle>{selectedGroup.name} Expenses</CardTitle>
							<ExpenseForm
								groupId={selectedGroup.id}
								members={selectedGroup.members}
								currency={selectedGroup.currency}
							/>
						</CardHeader>
						<CardContent>
							<ExpenseList groupId={selectedGroup.id} />
						</CardContent>
					</Card>
				</>
			)}
		</>
	);
}
