import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface DatePickerProps {
	label?: string;
	value: string;
	onChange: (value: string) => void;
	required?: boolean;
	className?: string;
}

export function DatePicker({ label, value, onChange, required, className }: DatePickerProps) {
	return (
		<div className={cn('space-y-2', className)}>
			{label && (
				<Label>
					{label}
					{required && <span className='text-destructive ml-1'>*</span>}
				</Label>
			)}
			<Input
				type='date'
				value={value}
				onChange={(e) => onChange(e.target.value)}
				required={required}
			/>
		</div>
	);
}
