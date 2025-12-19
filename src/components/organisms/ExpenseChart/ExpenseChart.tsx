'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
	Bar,
	BarChart,
	CartesianGrid,
	Legend,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from 'recharts';

interface ExpenseChartProps {
	data: Array<{ month: string; amount: number }>;
	currency?: string;
}

export function ExpenseChart({ data, currency = 'USD' }: ExpenseChartProps) {
	const formattedData = data.map((item) => ({
		...item,
		month: new Date(item.month + '-01').toLocaleDateString('en-US', {
			month: 'short',
			year: 'numeric',
		}),
	}));

	return (
		<Card>
			<CardHeader>
				<CardTitle>Monthly Spending</CardTitle>
			</CardHeader>
			<CardContent>
				<ResponsiveContainer width='100%' height={300}>
					<BarChart data={formattedData}>
						<CartesianGrid strokeDasharray='3 3' />
						<XAxis dataKey='month' />
						<YAxis />
						<Tooltip
							formatter={(value: number) =>
								new Intl.NumberFormat('en-US', {
									style: 'currency',
									currency,
								}).format(value)
							}
						/>
						<Legend />
						<Bar dataKey='amount' fill='hsl(var(--primary))' name='Spending' />
					</BarChart>
				</ResponsiveContainer>
			</CardContent>
		</Card>
	);
}
