import client from '@/api/client'
import useForm from '@/hooks/useForm'
import { AuthResponse } from '@/types/types'

import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import z from 'zod'

async function register(data: { email: string; password: string; username: string }) {
	const res = await client.post<AuthResponse>('/auth/register', data)
	return res.data
}

export default function RegisterForm() {
	const router = useRouter()

	const registerMutation = useMutation({
		mutationKey: ['register'],
		mutationFn: register,
		onSuccess: (data: AuthResponse) => {
			localStorage.setItem('accessToken', data.token)
			router.push('/')
		},
		onError: error => {
			console.error('Register error:', error)
		}
	})

	const form = useForm({
		defaultValues: {
			email: '',
			username: '',
			password: ''
		},
		validators: {
			onChange: z.object({
				email: z.email({ message: 'Email must be a valid email address' }),
				password: z
					.string()
					.min(8, { message: 'Password must be at least 8 characters' })
					.max(32, { message: 'Password must be at most 32 characters' })
					.regex(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]+$/, {
						message: 'Password must contain at least one letter and one number'
					}),
				username: z
					.string()
					.min(3, { message: 'Username must be at least 3 characters' })
					.max(20, { message: 'Username must be at most 20 characters' })
			})
		},
		onSubmit: ({ value }) => {
			registerMutation.mutate(value)
		}
	})

	return (
		<form
			className="space-y-6"
			onSubmit={e => {
				e.preventDefault()
				form.handleSubmit()
			}}
		>
			<div>
				<label htmlFor="email" className="block text-gray-800 font-medium mb-2">
					Email
				</label>
				<form.AppField
					name="email"
					children={field => (
						<>
							<field.TextField
								placeholder="email@example.com"
								required
								type="email"
								id="email"
								name={field.name}
								value={field.state.value}
								onBlur={field.handleBlur}
								onChange={e => field.handleChange(e.target.value)}
							/>
							{!field.state.meta.isValid && (
								<em className="text-sm text-red-900">
									{field.state.meta.errors.map(e => e?.message).join(',')}
								</em>
							)}
						</>
					)}
				/>
			</div>

			<div>
				<label htmlFor="username" className="block text-gray-800 font-medium mb-2">
					Username
				</label>
				<form.AppField
					name="username"
					children={field => (
						<>
							<field.TextField
								placeholder="Username"
								required
								type="text"
								id="username"
								name={field.name}
								value={field.state.value}
								onBlur={field.handleBlur}
								onChange={e => field.handleChange(e.target.value)}
							/>
							{!field.state.meta.isValid && (
								<em className="text-sm text-red-900">
									{field.state.meta.errors.map(e => e?.message).join(',')}
								</em>
							)}
						</>
					)}
				/>
			</div>

			<div>
				<label htmlFor="password" className="block text-gray-800 font-medium mb-2">
					Password
				</label>
				<form.AppField
					name="password"
					children={field => (
						<>
							<field.TextField
								placeholder="********"
								required
								type="password"
								id="password"
								name={field.name}
								value={field.state.value}
								onBlur={field.handleBlur}
								onChange={e => field.handleChange(e.target.value)}
							/>
							{!field.state.meta.isValid && (
								<em className="text-sm text-red-900">
									{field.state.meta.errors.map(e => e?.message).join(',')}
								</em>
							)}
						</>
					)}
				/>
			</div>

			<form.AppForm>
				<form.SubmitButton title="Sign Up" />
			</form.AppForm>
		</form>
	)
}
