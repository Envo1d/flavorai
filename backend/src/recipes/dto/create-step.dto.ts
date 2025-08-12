import { IsInt, IsString, Min } from 'class-validator'

export class CreateStepDto {
	@IsInt()
	@Min(1)
	order: number

	@IsString()
	text: string
}
