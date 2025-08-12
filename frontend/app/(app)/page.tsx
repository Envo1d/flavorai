'use client'

import client from '@/api/client'
import { Recipe } from '@/types/types'

import { useQuery } from '@tanstack/react-query'
import { Star } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'

async function fetchRecipes() {
	const res = await client.get('/recipes')
	return res.data as Recipe[]
}

export default function HomePage() {
	const [search, setSearch] = useState('')
	const [filteredRecipes, setFilteredRecipes] = useState<Recipe[]>([])
	const { data, isLoading, error, isSuccess } = useQuery({
		queryKey: ['recipes'],
		queryFn: fetchRecipes
	})

	useEffect(() => {
		if (isSuccess) {
			const filteredRecipes = data.filter(recipe => {
				return recipe.title.toLowerCase().includes(search.toLowerCase())
			})
			setFilteredRecipes(filteredRecipes)
		}
	}, [search, isSuccess, data])

	return (
		<main className="max-w-5xl mx-auto p-6">
			<h1 className="text-4xl font-bold mb-8 text-center text-primary">FlavorAI</h1>

			<input
				type="text"
				placeholder="Enter recipe title"
				value={search}
				onChange={e => setSearch(e.target.value)}
				className="w-full mb-4 px-5 py-4 rounded-xl border border-creamy text-dark text-lg focus:outline-none focus:ring-2 focus:ring-primary transition"
			/>

			{isLoading && <p className="text-dark text-center">Loading...</p>}

			{!isLoading && filteredRecipes.length === 0 && (
				<p className="text-dark text-center">Recipes not found.</p>
			)}

			<ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
				{filteredRecipes.map(recipe => (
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
		</main>
	)
}
