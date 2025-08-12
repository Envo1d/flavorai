import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common'

import { Auth } from '../auth/decorators/auth.decorator'
import { CurrentUser } from '../auth/decorators/user.decorator'

import { CreateRecipeDto } from './dto/create-recipe.dto'
import { RateRecipeDto } from './dto/rate-recipe.dto'

import { RecipesService } from './recipes.service'

@Controller('recipes')
export class RecipesController {
	constructor(private readonly recipesService: RecipesService) {}

	@Auth()
	@Post()
	async createHandler(
		@Body() createRecipeDto: CreateRecipeDto,
		@CurrentUser('id') id: string
	) {
		return await this.recipesService.create(createRecipeDto, id)
	}

	@Auth()
	@Get()
	async findAllHandler() {
		return await this.recipesService.findAll()
	}

	@Auth()
	@Get('/user')
	async findAllByUserHandler(@CurrentUser('id') id: string) {
		return await this.recipesService.findAllByUser(id)
	}

	@Auth()
	@Get(':id')
	async findOne(@Param('id') id: string, @CurrentUser('id') userId: string) {
		return await this.recipesService.findOne(id, userId)
	}

	@Auth()
	@Patch('/rate/:id')
	async rateRecipeHandler(
		@Param('id') id: string,
		@CurrentUser('id') userId: string,
		@Body() rateRecipeDto: RateRecipeDto
	) {
		return await this.recipesService.rateRecipe(id, userId, rateRecipeDto)
	}
}
