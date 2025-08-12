import client from '@/api/client'
import useForm from '@/hooks/useForm'
import { AuthResponse } from '@/types/types'

import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import z from 'zod'

async function login(data: { email: string; password: string }) {
	const res = await client.post<AuthResponse>('/auth/login', data)
	return res.data
}

export default function LoginForm() {
	const router = useRouter()

	const loginMutation = useMutation({
		mutationKey: ['login'],
		mutationFn: login,
		onSuccess: (data: AuthResponse) => {
			localStorage.setItem('accessToken', data.token)
			router.push('/')
		},
		onError: error => {
			console.error('Login error:', error)
		}
	})

	const form = useForm({
		defaultValues: {
			email: '',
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
					})
			})
		},
		onSubmit: ({ value }) => {
			loginMutation.mutate(value)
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
				<form.SubmitButton title="Sign In" />
			</form.AppForm>
		</form>
	)
}
