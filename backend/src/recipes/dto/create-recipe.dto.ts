import { Type } from 'class-transformer'
import {
	ArrayMinSize,
	IsArray,
	IsInt,
	IsNotEmpty,
	IsOptional,
	IsString,
	Min,
	ValidateNested
} from 'class-validator'

import { CreateIngredientDto } from './create-ingredient.dto'
import { CreateStepDto } from './create-step.dto'

export class CreateRecipeDto {
	@IsString()
	@IsNotEmpty()
	title: string

	@IsString()
	@IsOptional()
	description?: string

	@IsString()
	@IsOptional()
	imageUrl?: string

	@IsString()
	@IsOptional()
	cuisine?: string

	@IsInt()
	@Min(0)
	@IsOptional()
	prepTimeMin?: number

	@IsInt()
	@Min(1)
	@IsOptional()
	servings?: number

	@IsArray()
	@ArrayMinSize(1)
	@ValidateNested({ each: true })
	@Type(() => CreateIngredientDto)
	ingredients: CreateIngredientDto[]

	@IsArray()
	@ArrayMinSize(1)
	@ValidateNested({ each: true })
	@Type(() => CreateStepDto)
	steps: CreateStepDto[]
}
