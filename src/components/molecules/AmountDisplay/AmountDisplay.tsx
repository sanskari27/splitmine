interface AmountDisplayProps {
	amount: number;
	currency?: string;
	className?: string;
}

export function AmountDisplay({ amount, currency = 'USD', className }: AmountDisplayProps) {
	const formatted = new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency,
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	}).format(amount);

	return <span className={className}>{formatted}</span>;
}
