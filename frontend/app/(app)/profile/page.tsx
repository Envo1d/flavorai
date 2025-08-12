'use client'

import client from '@/api/client'
import { Profile } from '@/types/types'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'

async function logout() {
	const res = await client.post('/auth/logout')
	return res.data
}

async function profile() {
	const res = await client.get<Profile>('/auth/me')
	return res.data
}

export default function ProfilePage() {
	const router = useRouter()
	const queryClient = useQueryClient()

	const logoutMutation = useMutation({
		mutationKey: ['logout'],
		mutationFn: logout,
		onSuccess: () => {
			localStorage.removeItem('accessToken')
			queryClient.clear()

			router.push('/auth')
		}
	})

	const { data, isLoading, error, isSuccess } = useQuery({
		queryKey: ['profile'],
		queryFn: profile
	})

	return (
		<main className="max-w-5xl mx-auto p-6">
			<h1 className="text-4xl font-bold mb-8 text-center text-primary">FlavorAI</h1>

			<div className="border rounded-xl p-6 mb-6 border-creamy">
				<h2 className="text-2xl font-bold mb-6 text-center text-dark">Your Profile</h2>

				<div className="mb-4">
					<span className="block text-dark text-sm font-medium mb-2">Username</span>
					<div className="w-full px-5 py-4 rounded-xl bg-gray-50 text-dark text-lg border border-creamy">
						{isLoading ? '' : data?.username}
					</div>
				</div>

				<div className="mb-6">
					<span className="block text-dark text-sm font-medium mb-2">Email</span>
					<div className="w-full px-5 py-4 rounded-xl bg-gray-50 text-dark text-lg border border-creamy">
						{isLoading ? '' : data?.email}
					</div>
				</div>

				<button
					type="button"
					onClick={() => logoutMutation.mutate()}
					className="w-full py-4 cursor-pointer rounded-xl bg-primary text-white text-lg font-semibold hover:bg-primary-dark transition focus:outline-none focus:ring-2 focus:ring-primary"
				>
					Logout
				</button>
			</div>
		</main>
	)
}
