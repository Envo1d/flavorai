'use client'

import { setOnForbidden } from '@/api/client'
import { getQueryClient } from '@/utils/get-query-client'

import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { useRouter } from 'next/navigation'
import type * as React from 'react'
import { useEffect } from 'react'

function AuthRedirectProvider({ children }: { children: React.ReactNode }) {
	const router = useRouter()

	useEffect(() => {
		setOnForbidden(() => {
			router.push('/auth')
		})

		return () => setOnForbidden(() => {})
	}, [router])

	return <>{children}</>
}

export default function Providers({ children }: { children: React.ReactNode }) {
	const queryClient = getQueryClient()

	return (
		<AuthRedirectProvider>
			<QueryClientProvider client={queryClient}>
				{children}
				<ReactQueryDevtools initialIsOpen={false} />
			</QueryClientProvider>
		</AuthRedirectProvider>
	)
}
