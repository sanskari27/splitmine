import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface FormFieldProps {
	label: string;
	name: string;
	type?: string;
	value?: string | number;
	onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
	placeholder?: string;
	required?: boolean;
	error?: string;
	className?: string;
}

export function FormField({
	label,
	name,
	type = 'text',
	value,
	onChange,
	placeholder,
	required,
	error,
	className,
}: FormFieldProps) {
	return (
		<div className={cn('space-y-2', className)}>
			<Label htmlFor={name}>
				{label}
				{required && <span className='text-destructive ml-1'>*</span>}
			</Label>
			<Input
				id={name}
				name={name}
				type={type}
				value={value}
				onChange={onChange}
				placeholder={placeholder}
				required={required}
				className={error ? 'border-destructive' : ''}
			/>
			{error && <p className='text-sm text-destructive'>{error}</p>}
		</div>
	);
}
