'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ReactNode } from 'react'

const navItems = [
	{ href: '/', label: 'Home' },
	{ href: '/my-recipes', label: 'My Recipes' },
	{ href: '/add-recipe', label: 'Add Recipe' },
	{ href: '/profile', label: 'Profile' }
]

export default function AppLayout({ children }: { children: ReactNode }) {
	const pathname = usePathname()

	return (
		<div className="flex min-h-screen">
			{/* Desktop sidebar */}
			<nav className="hidden md:flex flex-col w-60 bg-gray-100 border-r border-gray-300 p-4">
				{navItems.map(({ href, label }) => (
					<Link
						key={href}
						href={href}
						className={`py-3 px-4 rounded-lg mb-2 text-gray-700 hover:bg-gray-200 ${
							pathname === href ? 'bg-primary text-white font-semibold' : ''
						}`}
					>
						{label}
					</Link>
				))}
			</nav>

			{/* Main content */}
			<main className="flex-1 p-6">{children}</main>

			{/* Mobile bottom nav */}
			<nav className="fixed bottom-0 left-0 right-0 flex justify-around bg-white border-t border-gray-300 md:hidden">
				{navItems.map(({ href, label }) => (
					<Link
						key={href}
						href={href}
						className={`flex-1 py-2 text-center text-gray-600 hover:bg-gray-100 ${
							pathname === href ? 'text-primary font-semibold' : ''
						}`}
					>
						{label}
					</Link>
				))}
			</nav>
		</div>
	)
}
