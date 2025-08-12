import { Injectable, NotFoundException } from '@nestjs/common'

import { CreateRecipeDto } from './dto/create-recipe.dto'
import { RateRecipeDto } from './dto/rate-recipe.dto'

import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class RecipesService {
	constructor(private readonly prisma: PrismaService) {}

	async create(dto: CreateRecipeDto, userId: string) {
		const { ingredients, steps, ...recipeData } = dto

		return this.prisma.recipe.create({
			data: {
				...recipeData,
				authorId: userId,
				ingredients: {
					create: ingredients.map(ingredient => ({
						name: ingredient.name,
						quantity: ingredient.quantity
					}))
				},
				steps: {
					create: steps.map(step => ({
						order: step.order,
						text: step.text
					}))
				}
			},
			include: {
				ingredients: true,
				steps: true
			}
		})
	}

	async findAll() {
		const recipes = await this.prisma.recipe.findMany({
			select: {
				id: true,
				title: true,
				description: true,
				ratings: {
					select: {
						value: true
					}
				}
			}
		})

		return recipes.map(recipe => {
			const ratings = recipe.ratings.map(r => r.value)
			const averageRating = ratings.length
				? ratings.reduce((sum, val) => sum + val, 0) / ratings.length
				: 0

			return {
				id: recipe.id,
				title: recipe.title,
				description: recipe.description,
				rating: Number(averageRating.toFixed(0))
			}
		})
	}

	async findAllByUser(userId: string) {
		const recipes = await this.prisma.recipe.findMany({
			where: {
				authorId: userId
			},
			select: {
				id: true,
				title: true,
				description: true,
				ratings: {
					select: {
						value: true
					}
				}
			}
		})

		return recipes.map(recipe => {
			const ratings = recipe.ratings.map(r => r.value)
			const averageRating = ratings.length
				? ratings.reduce((sum, val) => sum + val, 0) / ratings.length
				: 0

			return {
				id: recipe.id,
				title: recipe.title,
				description: recipe.description,
				rating: Number(averageRating.toFixed(0))
			}
		})
	}

	async findOne(id: string, userId: string) {
		const recipe = await this.prisma.recipe.findUnique({
			where: { id },
			include: {
				author: {
					select: {
						id: true,
						username: true
					}
				},
				ingredients: {
					select: {
						id: true,
						name: true,
						quantity: true
					},
					orderBy: { createdAt: 'asc' }
				},
				steps: {
					select: {
						id: true,
						order: true,
						text: true
					},
					orderBy: { order: 'asc' }
				},
				ratings: {
					select: {
						id: true,
						value: true,
						createdAt: true,
						user: {
							select: {
								id: true,
								username: true
							}
						}
					}
				},
				notes: {
					where: userId ? { userId } : { id: { in: [] } },
					select: {
						id: true,
						content: true,
						createdAt: true,
						updatedAt: true
					},
					orderBy: { createdAt: 'desc' }
				}
			}
		})

		if (!recipe) {
			throw new NotFoundException(`Recipe with ID ${id} not found`)
		}

		const averageRating = recipe.ratings.length
			? parseFloat(
					(
						recipe.ratings.reduce((sum, rating) => sum + rating.value, 0) /
						recipe.ratings.length
					).toFixed(0)
				)
			: 0

		const userRating = userId
			? recipe.ratings.find(rating => rating.user.id === userId)?.value || null
			: null

		return {
			...recipe,
			averageRating,
			userRating
		}
	}

	async rateRecipe(id: string, userId: string, dto: RateRecipeDto) {
		return this.prisma.rating.create({
			data: {
				recipeId: id,
				userId,
				value: dto.rate
			},
			select: {
				recipeId: true,
				value: true,
				userId: true
			}
		})
	}
}
