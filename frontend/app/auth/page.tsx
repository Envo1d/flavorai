'use client'

import LoginForm from '@/components/LoginForm'
import RegisterForm from '@/components/RegisterForm'

import { useState } from 'react'

export default function LoginPage() {
	const [isLogin, setIsLogin] = useState(true)

	return (
		<div className="min-h-screen bg-background flex flex-col justify-center px-6 py-12 sm:px-12">
			<div className="max-w-md w-full mx-auto bg-white rounded-2xl shadow-lg p-8">
				<h1 className="text-3xl font-semibold text-primary text-center mb-6">FlavorAI</h1>
				<p className="text-center text-gray-700 mb-8">Discover and manage recipes</p>

				{isLogin ? <LoginForm /> : <RegisterForm />}

				<p className="text-center text-gray-600 mt-6 text-sm">
					{isLogin ? `Don't have an account? ` : `Already have an account? `}
					<button
						type="button"
						className="text-primary font-semibold hover:underline cursor-pointer"
						onClick={() => setIsLogin(prev => !prev)}
					>
						{isLogin ? 'Sign Up' : 'Sign In'}
					</button>
				</p>
			</div>
		</div>
	)
}
