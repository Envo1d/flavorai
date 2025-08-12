'use client'

import client from '@/api/client'
import { RecipeDetails } from '@/types/types'

import { useMutation, useQuery } from '@tanstack/react-query'
import { Clock, Star, Users, Utensils } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { use, useEffect } from 'react'

async function fetchRecipe(id: string) {
	const res = await client.get(`/recipes/${id}`)
	return res.data as RecipeDetails
}

async function rateRecipe(data: { id: string; rate: number }) {
	const res = await client.patch(`/recipes/rate/${data.id}`, { rate: data.rate })
	return res.data
}

export default function RecipePage({ params }: { params: Promise<{ id: string }> }) {
	const { id } = use(params)
	const router = useRouter()

	const { data, isLoading, refetch } = useQuery({
		queryKey: ['recipe'],
		queryFn: () => fetchRecipe(id),
		enabled: false
	})

	const { mutate, isSuccess } = useMutation({
		mutationKey: ['recipe-rate'],
		mutationFn: rateRecipe
	})

	useEffect(() => {
		if (id !== undefined) refetch()
	}, [id, refetch])

	useEffect(() => {
		if (isSuccess) refetch()
	}, [isSuccess, refetch])

	const handleRateRecipe = (rate: number) => {
		mutate({ id, rate })
	}

	if (isLoading) {
		return (
			<main className="max-w-5xl mx-auto p-6">
				<div className="text-center py-20">
					<div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto"></div>
					<p className="mt-4 text-dark">Loading recipe...</p>
				</div>
			</main>
		)
	}

	if (!data) {
		return (
			<main className="max-w-5xl mx-auto p-6">
				<div className="text-center py-20">
					<h2 className="text-2xl font-bold text-dark mb-4">Recipe Not Found</h2>
					<button
						type="button"
						onClick={() => router.push('/')}
						className="px-6 py-3 bg-primary text-white rounded-xl hover:bg-primary-dark transition"
					>
						Browse Recipes
					</button>
				</div>
			</main>
		)
	}

	return (
		<main className="max-w-5xl mx-auto p-6">
			<div className="mb-10">
				<h1 className="text-4xl font-bold text-dark mb-4">{data.title}</h1>

				<div className="flex flex-wrap items-center gap-4 mb-6">
					<div className="flex items-center text-dark">
						<Clock className="mr-2 text-primary" size={20} />
						<span>{data.prepTimeMin} minutes</span>
					</div>
					<div className="flex items-center text-dark">
						<Users className="mr-2 text-primary" size={20} />
						<span>{data.servings} servings</span>
					</div>
					{data.cuisine && (
						<div className="flex items-center text-dark">
							<Utensils className="mr-2 text-primary" size={20} />
							<span>{data.cuisine}</span>
						</div>
					)}
				</div>

				<div className="flex items-center mb-4">
					<div className="flex space-x-1 mr-4">
						{[1, 2, 3, 4, 5].map(num => (
							<Star
								key={num}
								size={20}
								className={
									num <= Math.round(data.averageRating)
										? 'text-yellow-400 fill-yellow-400'
										: 'text-gray-300'
								}
							/>
						))}
					</div>
					<span className="text-dark">{data.averageRating.toFixed(0)}</span>
				</div>

				{data.description && <p className="text-lg text-dark mb-6">{data.description}</p>}

				{data.imageUrl && (
					<div className="rounded-xl overflow-hidden mb-8">
						<img
							src={data.imageUrl}
							alt={data.title}
							className="w-full h-96 object-cover"
						/>
					</div>
				)}
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
				<div className="lg:col-span-1">
					<div className="bg-creamy rounded-xl p-6">
						<h2 className="text-2xl font-bold text-dark mb-6 pb-2 border-b border-gray-200">
							Ingredients
						</h2>
						<ul className="space-y-3">
							{data.ingredients.map(ingredient => (
								<li key={ingredient.id} className="flex items-start">
									<span className="text-primary mr-2">•</span>
									<span className="text-dark">
										{ingredient.quantity && `${ingredient.quantity} - `}
										{ingredient.name}
									</span>
								</li>
							))}
						</ul>
					</div>
				</div>

				<div className="lg:col-span-2">
					<div className="mb-10">
						<h2 className="text-2xl font-bold text-dark mb-6 pb-2 border-b border-gray-200">
							Preparation
						</h2>
						<div className="space-y-6">
							{data.steps.map(step => (
								<div key={step.id} className="flex">
									<div className="flex-shrink-0 mr-4">
										<div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
											<span className="text-white font-bold">{step.order}</span>
										</div>
									</div>
									<p className="text-dark pt-2">{step.text}</p>
								</div>
							))}
						</div>
					</div>

					<div className="mb-10">
						<h2 className="text-2xl font-bold text-dark mb-4">Your Rating</h2>
						<div className="flex items-center">
							<div className="flex space-x-1 mr-4">
								{[1, 2, 3, 4, 5].map(num => (
									<button
										type="button"
										key={num}
										onClick={() => handleRateRecipe(num)}
										disabled={data?.userRating !== undefined}
										className="focus:outline-none"
									>
										<Star
											size={24}
											className={
												num <= data?.userRating
													? 'text-yellow-400 fill-yellow-400 hover:text-yellow-500 cursor-pointer'
													: 'text-gray-300 hover:text-gray-400 cursor-pointer'
											}
										/>
									</button>
								))}
							</div>
							<span className="text-dark">
								{data.userRating
									? `You rated this ${data.userRating} stars`
									: 'Rate this recipe'}
							</span>
						</div>
					</div>

					<div>
						<div className="flex justify-between items-center mb-4">
							<h2 className="text-2xl font-bold text-dark">Your Notes</h2>
						</div>

						{data.notes.length > 0 ? (
							<div className="bg-creamy rounded-xl p-6">
								{data.notes.map(note => (
									<div key={note.id} className="mb-4 last:mb-0">
										<p className="text-dark whitespace-pre-line">{note.content}</p>
										<p className="text-gray-500 text-sm mt-2">
											{new Date(note.createdAt).toLocaleDateString()}
										</p>
									</div>
								))}
							</div>
						) : (
							<div className="bg-creamy rounded-xl p-6 text-center">
								<p className="text-dark">You haven't added any notes yet</p>
							</div>
						)}
					</div>
				</div>
			</div>
		</main>
	)
}
