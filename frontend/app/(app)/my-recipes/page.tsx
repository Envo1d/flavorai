'use client'

import client from '@/api/client'
import { Profile, Recipe } from '@/types/types'

import { useQuery } from '@tanstack/react-query'
import { Star } from 'lucide-react'
import Link from 'next/link'

async function fetchRecipes() {
	const res = await client.get('/recipes/user')
	return res.data as Recipe[]
}

async function profile() {
	const res = await client.get<Profile>('/auth/me')
	return res.data
}

export default function MyRecipesPage() {
	const { data: profileData, isSuccess: isProfileSuccess } = useQuery({
		queryKey: ['profile'],
		queryFn: profile,
		refetchOnMount: true
	})

	const {
		data: recipesData,
		isLoading: isRecipesLoading,
		isSuccess: isRecipesSuccess
	} = useQuery({
		queryKey: [`user-recipes`],
		queryFn: fetchRecipes,
		enabled: !isProfileSuccess
	})

	return (
		<main className="max-w-5xl mx-auto p-6">
			<h1 className="text-4xl font-bold mb-8 text-center text-primary">FlavorAI</h1>
			<h3 className="text-2xl font-bold mb-8 text-center text-primary">
				{profileData?.username} recipes
			</h3>

			{isRecipesLoading && <p className="text-dark text-center">Loading...</p>}

			{!isRecipesLoading && recipesData?.length === 0 && (
				<p className="text-dark text-center">Recipes not found.</p>
			)}

			{isRecipesSuccess && (
				<ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
					{recipesData?.map(recipe => (
						<li
							key={recipe.id}
							className="border rounded-xl p-4 cursor-pointer transition-shadow border-creamy hover:shadow-lg hover:border-primary"
						>
							<Link href={`/recipe/${recipe.id}`}>
								<div className="h-32 w-full mb-4 bg-gray-200 rounded-lg md:h-40" />

								<h2 className="text-xl font-semibold text-dark hover:text-primary mb-2">
									{recipe.title}
								</h2>
								{recipe.description && (
									<p className="text-dark mb-4">{recipe.description}</p>
								)}

								<div className="flex space-x-1">
									{[1, 2, 3, 4, 5].map(num => (
										<Star
											key={num}
											size={24}
											className={
												num <= recipe.rating
													? 'text-yellow-400 fill-yellow-400 hover:text-yellow-500'
													: 'text-gray-300 hover:text-gray-400'
											}
										/>
									))}
								</div>
							</Link>
						</li>
					))}
				</ul>
			)}
		</main>
	)
}
