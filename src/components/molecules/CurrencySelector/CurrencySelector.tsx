import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD', 'CHF', 'CNY', 'SGD'];

interface CurrencySelectorProps {
	label?: string;
	value: string;
	onChange: (value: string) => void;
	required?: boolean;
	className?: string;
}

export function CurrencySelector({
	label,
	value,
	onChange,
	required,
	className,
}: CurrencySelectorProps) {
	return (
		<div className={cn('space-y-2', className)}>
			{label && (
				<Label>
					{label}
					{required && <span className='text-destructive ml-1'>*</span>}
				</Label>
			)}
			<select
				className='flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm'
				value={value}
				onChange={(e) => onChange(e.target.value)}
				required={required}
			>
				{CURRENCIES.map((currency) => (
					<option key={currency} value={currency}>
						{currency}
					</option>
				))}
			</select>
		</div>
	);
}
