import {
	IsEmail,
	IsNotEmpty,
	IsString,
	Matches,
	MaxLength,
	MinLength
} from 'class-validator'

export class RegisterDto {
	@IsEmail({}, { message: 'Email must be a valid email address' })
	email: string

	@IsString()
	@IsNotEmpty({ message: 'Password is required' })
	@MinLength(8, { message: 'Password must be at least 8 characters' })
	@MaxLength(32, { message: 'Password must be at most 32 characters' })
	@Matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]+$/, {
		message: 'Password must contain at least one letter and one number'
	})
	password: string

	@IsString()
	@IsNotEmpty({ message: 'Username is required' })
	@MinLength(3, { message: 'Username must be at least 3 characters' })
	@MaxLength(20, { message: 'Username must be at most 20 characters' })
	username: string
}
