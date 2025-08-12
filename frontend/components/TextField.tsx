interface TextFieldProps {
	placeholder: string
	name: string
	value: string
	type?: 'text' | 'password' | 'email'
	required?: boolean
	id: string
	onBlur?: (event: React.FocusEvent<HTMLInputElement>) => void
	onChange: (event: React.ChangeEvent<HTMLInputElement>) => void
}

export default function TextField({
	placeholder,
	name,
	value,
	id,
	required = false,
	type = 'text',
	onBlur,
	onChange
}: TextFieldProps) {
	return (
		<input
			id={id}
			type={type}
			name={name}
			value={value}
			onBlur={onBlur}
			onChange={onChange}
			required={required}
			placeholder={placeholder}
			className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
		/>
	)
}
