interface SubmitButtonProps {
	title: string
}

export default function SubmitButton({ title }: SubmitButtonProps) {
	return (
		<button
			type="submit"
			className="w-full bg-primary text-white py-3 rounded-xl font-semibold hover:bg-primary-darker transition-colors duration-300 cursor-pointer"
		>
			{title}
		</button>
	)
}
