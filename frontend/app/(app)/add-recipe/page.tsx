'use client'

import client from '@/api/client'
import useForm from '@/hooks/useForm'

import { useMutation } from '@tanstack/react-query'
import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react'
import { z } from 'zod'

const recipeSchema = z.object({
	title: z.string().min(1, 'Title is required').max(100),
	description: z.string().max(500).optional(),
	imageUrl: z.string().url('Invalid URL').optional().or(z.literal('')),
	cuisine: z.string().max(50).optional(),
	prepTimeMin: z.coerce.number().int().min(0).max(1000).optional(),
	servings: z.coerce.number().int().min(1).max(100).optional(),
	ingredients: z
		.array(
			z.object({
				name: z.string().min(1, 'Ingredient name is required'),
				quantity: z.string().max(50).optional()
			})
		)
		.min(1, 'At least one ingredient is required'),
	steps: z
		.array(
			z.object({
				order: z.number().int().min(1),
				text: z.string().min(1, 'Step description is required')
			})
		)
		.min(1, 'At least one step is required')
})

export default function CreateRecipePage() {
	const createRecipeMutation = useMutation({
		mutationFn: async data => {
			const response = await client.post('/recipes', data)
			return response.data
		},
		mutationKey: ['recipe']
	})

	const form = useForm({
		defaultValues: {
			title: '',
			description: '',
			imageUrl: '',
			cuisine: '',
			prepTimeMin: '',
			servings: '',
			ingredients: [{ name: '', quantity: '' }],
			steps: [{ order: 1, text: '' }]
		},
		validators: {
			onChange: recipeSchema
		},
		onSubmit: ({ value }) => {
			createRecipeMutation.mutate(value)
		}
	})

	const addIngredient = () => {
		form.setFieldValue('ingredients', [
			...form.getFieldValue('ingredients'),
			{ name: '', quantity: '' }
		])
	}

	const removeIngredient = (index: number) => {
		const ingredients = [...form.getFieldValue('ingredients')]
		ingredients.splice(index, 1)
		form.setFieldValue('ingredients', ingredients)
	}

	const addStep = () => {
		const steps = [...form.getFieldValue('steps')]
		form.setFieldValue('steps', [...steps, { order: steps.length + 1, text: '' }])
	}

	const removeStep = (index: number) => {
		const steps = [...form.getFieldValue('steps')]
		steps.splice(index, 1)

		const reordered = steps.map((step, i) => ({ ...step, order: i + 1 }))
		form.setFieldValue('steps', reordered)
	}

	const moveStep = (index: number, direction: 'up' | 'down') => {
		const steps = [...form.getFieldValue('steps')]
		if (
			(direction === 'up' && index === 0) ||
			(direction === 'down' && index === steps.length - 1)
		)
			return

		const newIndex = direction === 'up' ? index - 1 : index + 1
		;[steps[index], steps[newIndex]] = [steps[newIndex], steps[index]]

		const reordered = steps.map((step, i) => ({ ...step, order: i + 1 }))
		form.setFieldValue('steps', reordered)
	}

	return (
		<main className="max-w-4xl mx-auto p-6">
			<h1 className="text-3xl font-bold mb-8 text-center text-primary">
				Create New Recipe
			</h1>

			<form
				className="space-y-8"
				onSubmit={e => {
					e.preventDefault()
					form.handleSubmit()
				}}
			>
				<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
					<div>
						<label htmlFor="title" className="block text-dark font-medium mb-2">
							Recipe Title *
						</label>
						<form.AppField
							name="title"
							children={field => (
								<div>
									<input
										type="text"
										placeholder="e.g., Vegetable Stir Fry"
										className="w-full px-4 py-3 rounded-lg border border-creamy text-dark focus:outline-none focus:ring-2 focus:ring-primary"
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={e => field.handleChange(e.target.value)}
									/>
									{!field.state.meta.isValid && (
										<p className="mt-1 text-sm text-red-600">
											{field.state.meta.errors[0]?.message}
										</p>
									)}
								</div>
							)}
						/>
					</div>

					<div>
						<label className="block text-dark font-medium mb-2">Cuisine</label>
						<form.AppField
							name="cuisine"
							children={field => (
								<input
									type="text"
									placeholder="e.g., Asian, Italian"
									className="w-full px-4 py-3 rounded-lg border border-creamy text-dark focus:outline-none focus:ring-2 focus:ring-primary"
									value={field.state.value}
									onBlur={field.handleBlur}
									onChange={e => field.handleChange(e.target.value)}
								/>
							)}
						/>
					</div>

					<div>
						<label className="block text-dark font-medium mb-2">
							Prep Time (minutes)
						</label>
						<form.AppField
							name="prepTimeMin"
							children={field => (
								<input
									type="number"
									min="0"
									placeholder="e.g., 30"
									className="w-full px-4 py-3 rounded-lg border border-creamy text-dark focus:outline-none focus:ring-2 focus:ring-primary"
									value={field.state.value}
									onBlur={field.handleBlur}
									onChange={e => field.handleChange(e.target.value)}
								/>
							)}
						/>
					</div>

					<div>
						<label className="block text-dark font-medium mb-2">Servings</label>
						<form.AppField
							name="servings"
							children={field => (
								<input
									type="number"
									min="1"
									placeholder="e.g., 4"
									className="w-full px-4 py-3 rounded-lg border border-creamy text-dark focus:outline-none focus:ring-2 focus:ring-primary"
									value={field.state.value}
									onBlur={field.handleBlur}
									onChange={e => field.handleChange(e.target.value)}
								/>
							)}
						/>
					</div>

					<div className="md:col-span-2">
						<label className="block text-dark font-medium mb-2">Image URL</label>
						<form.AppField
							name="imageUrl"
							children={field => (
								<input
									type="text"
									placeholder="https://example.com/recipe.jpg"
									className="w-full px-4 py-3 rounded-lg border border-creamy text-dark focus:outline-none focus:ring-2 focus:ring-primary"
									value={field.state.value}
									onBlur={field.handleBlur}
									onChange={e => field.handleChange(e.target.value)}
								/>
							)}
						/>
					</div>

					<div className="md:col-span-2">
						<label className="block text-dark font-medium mb-2">Description</label>
						<form.AppField
							name="description"
							children={field => (
								<textarea
									placeholder="Describe your recipe..."
									rows={3}
									className="w-full px-4 py-3 rounded-lg border border-creamy text-dark focus:outline-none focus:ring-2 focus:ring-primary"
									value={field.state.value}
									onBlur={field.handleBlur}
									onChange={e => field.handleChange(e.target.value)}
								/>
							)}
						/>
					</div>
				</div>

				<div className="border-t border-creamy pt-8">
					<div className="flex justify-between items-center mb-6">
						<h2 className="text-xl font-bold text-dark">Ingredients</h2>
						<button
							type="button"
							onClick={addIngredient}
							className="flex items-center text-primary hover:text-primary-dark"
						>
							<Plus size={18} className="mr-1" /> Add Ingredient
						</button>
					</div>

					{form.getFieldValue('ingredients').map((_, index) => (
						<div key={index} className="grid grid-cols-12 gap-4 mb-4 items-start">
							<form.AppField
								name={`ingredients.${index}.name`}
								children={field => (
									<div className="col-span-5">
										<input
											type="text"
											placeholder="Ingredient name *"
											className="w-full px-4 py-3 rounded-lg border border-creamy text-dark focus:outline-none focus:ring-2 focus:ring-primary"
											value={field.state.value}
											onBlur={field.handleBlur}
											onChange={e => field.handleChange(e.target.value)}
										/>
										{!field.state.meta.isValid && (
											<p className="mt-1 text-sm text-red-600">
												{field.state.meta.errors[0]?.message}
											</p>
										)}
									</div>
								)}
							/>

							<form.AppField
								name={`ingredients.${index}.quantity`}
								children={field => (
									<div className="col-span-5">
										<input
											type="text"
											placeholder="Quantity (e.g., 1 cup)"
											className="w-full px-4 py-3 rounded-lg border border-creamy text-dark focus:outline-none focus:ring-2 focus:ring-primary"
											value={field.state.value}
											onBlur={field.handleBlur}
											onChange={e => field.handleChange(e.target.value)}
										/>
									</div>
								)}
							/>

							<div className="col-span-2 flex justify-end">
								{form.getFieldValue('ingredients').length > 1 && (
									<button
										type="button"
										onClick={() => removeIngredient(index)}
										className="p-3 text-red-600 hover:text-red-800"
										aria-label="Remove ingredient"
									>
										<Trash2 size={18} />
									</button>
								)}
							</div>
						</div>
					))}
				</div>

				<div className="border-t border-creamy pt-8">
					<div className="flex justify-between items-center mb-6">
						<h2 className="text-xl font-bold text-dark">Preparation Steps</h2>
						<button
							type="button"
							onClick={addStep}
							className="flex items-center text-primary hover:text-primary-dark"
						>
							<Plus size={18} className="mr-1" /> Add Step
						</button>
					</div>

					{form.getFieldValue('steps').map((step, index) => (
						<div key={index} className="mb-6 p-4 bg-creamy rounded-lg">
							<div className="flex justify-between items-start mb-3">
								<div className="flex items-center">
									<span className="bg-primary text-white w-8 h-8 rounded-full flex items-center justify-center mr-3">
										{step.order}
									</span>
									<h3 className="font-medium text-dark">Step {step.order}</h3>
								</div>

								<div className="flex space-x-2">
									<button
										type="button"
										onClick={() => moveStep(index, 'up')}
										disabled={index === 0}
										className={`p-1 rounded ${index === 0 ? 'text-gray-300' : 'text-dark hover:text-primary'}`}
										aria-label="Move step up"
									>
										<ChevronUp size={18} />
									</button>

									<button
										type="button"
										onClick={() => moveStep(index, 'down')}
										disabled={index === form.getFieldValue('steps').length - 1}
										className={`p-1 rounded ${index === form.getFieldValue('steps').length - 1 ? 'text-gray-300' : 'text-dark hover:text-primary'}`}
										aria-label="Move step down"
									>
										<ChevronDown size={18} />
									</button>

									{form.getFieldValue('steps').length > 1 && (
										<button
											type="button"
											onClick={() => removeStep(index)}
											className="p-1 text-red-600 hover:text-red-800"
											aria-label="Remove step"
										>
											<Trash2 size={18} />
										</button>
									)}
								</div>
							</div>

							<form.AppField
								name={`steps.${index}.text`}
								children={field => (
									<div>
										<textarea
											placeholder="Describe this step..."
											rows={3}
											className="w-full px-4 py-3 rounded-lg border border-creamy text-dark focus:outline-none focus:ring-2 focus:ring-primary"
											value={field.state.value}
											onBlur={field.handleBlur}
											onChange={e => field.handleChange(e.target.value)}
										/>
										{!field.state.meta.isValid && (
											<p className="mt-1 text-sm text-red-600">
												{field.state.meta.errors[0]?.message}
											</p>
										)}
									</div>
								)}
							/>
						</div>
					))}
				</div>

				<div className="border-t border-creamy pt-8 flex justify-end space-x-4">
					<button
						type="button"
						className="px-6 py-3 border border-gray-300 text-dark rounded-lg hover:bg-gray-50"
						onClick={() => window.history.back()}
					>
						Cancel
					</button>

					<form.AppForm>
						<form.SubmitButton
							title={createRecipeMutation.isPending ? 'Saving...' : 'Create Recipe'}
						/>
					</form.AppForm>
				</div>

				{createRecipeMutation.isError && (
					<div className="mt-4 p-4 bg-red-100 text-red-700 rounded-lg">
						Error: {createRecipeMutation.error.message}
					</div>
				)}

				{createRecipeMutation.isSuccess && (
					<div className="mt-4 p-4 bg-green-100 text-green-700 rounded-lg">
						Recipe created successfully!
					</div>
				)}
			</form>
		</main>
	)
}
