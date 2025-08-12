import { IsInt, Min } from 'class-validator'

export class RateRecipeDto {
	@IsInt()
	@Min(1)
	rate: number
}
