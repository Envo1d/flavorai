import type { Metadata } from 'next'
import { Onest } from 'next/font/google'
import './globals.css'

import Providers from './providers'

const onestSans = Onest({
	variable: '--font-onest-sans',
	subsets: ['latin']
})

export const metadata: Metadata = {
	title: 'FlavorAI',
	description: 'FlavorAI - discover receipts'
}

export default function RootLayout({
	children
}: Readonly<{
	children: React.ReactNode
}>) {
	return (
		<html lang="en">
			<body className={`${onestSans.variable} antialiased`}>
				<Providers>{children}</Providers>
			</body>
		</html>
	)
}
