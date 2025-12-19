'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

interface CategoryChartProps {
	data: Array<{ category: string; amount: number }>;
	currency?: string;
}

const COLORS = [
	'hsl(var(--primary))',
	'hsl(var(--chart-1))',
	'hsl(var(--chart-2))',
	'hsl(var(--chart-3))',
	'hsl(var(--chart-4))',
	'#8884d8',
	'#82ca9d',
	'#ffc658',
];

export function CategoryChart({ data, currency = 'USD' }: CategoryChartProps) {
	const formattedData = data.map((item) => ({
		name: item.category,
		value: item.amount,
	}));

	return (
		<Card>
			<CardHeader>
				<CardTitle>Spending by Category</CardTitle>
			</CardHeader>
			<CardContent>
				{formattedData.length === 0 ? (
					<p className='text-sm text-muted-foreground text-center py-8'>
						No category data available
					</p>
				) : (
					<ResponsiveContainer width='100%' height={300}>
						<PieChart>
							<Pie
								data={formattedData}
								cx='50%'
								cy='50%'
								labelLine={false}
								label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
								outerRadius={80}
								fill='#8884d8'
								dataKey='value'
							>
								{formattedData.map((entry, index) => (
									<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
								))}
							</Pie>
							<Tooltip
								formatter={(value: number) =>
									new Intl.NumberFormat('en-US', {
										style: 'currency',
										currency,
									}).format(value)
								}
							/>
							<Legend />
						</PieChart>
					</ResponsiveContainer>
				)}
			</CardContent>
		</Card>
	);
}
