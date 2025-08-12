import {
	Body,
	Controller,
	ForbiddenException,
	Get,
	HttpCode,
	HttpStatus,
	Post,
	Req,
	Res
} from '@nestjs/common'

import type { Request, Response } from 'express'

import { Auth } from './decorators/auth.decorator'
import { CurrentUser } from './decorators/user.decorator'

import { LoginDto } from './dto/login.dto'
import { RegisterDto } from './dto/register.dto'

import { AuthService } from './auth.service'
@Controller('auth')
export class AuthController {
	constructor(private readonly authService: AuthService) {}

	@HttpCode(HttpStatus.CREATED)
	@Post('/register')
	async registerHandler(
		@Body() registerDto: RegisterDto,
		@Res({ passthrough: true }) res: Response
	) {
		const data = await this.authService.register(registerDto)

		res.cookie('refresh_token', data.tokens.refreshToken, {
			httpOnly: true,
			sameSite: 'strict',
			maxAge: 7 * 24 * 60 * 60 * 1000
		})

		return { user: data.user, token: data.tokens.accessToken }
	}

	@HttpCode(HttpStatus.OK)
	@Post('/login')
	async loginHandler(
		@Body() loginDto: LoginDto,
		@Res({ passthrough: true }) res: Response
	) {
		const data = await this.authService.login(loginDto)

		res.cookie('refresh_token', data.tokens.refreshToken, {
			httpOnly: true,
			sameSite: 'lax',
			maxAge: 7 * 24 * 60 * 60 * 1000
		})

		return { user: data.user, token: data.tokens.accessToken }
	}

	@HttpCode(HttpStatus.OK)
	@Auth()
	@Post('/logout')
	async logoutHandler(@Res({ passthrough: true }) res: Response) {
		res.cookie('refresh_token', null, {
			httpOnly: true,
			sameSite: 'lax',
			maxAge: -1
		})

		return { message: 'Logged out' }
	}

	@Auth()
	@Get('/me')
	async currentUserHandler(@CurrentUser('id') id: string) {
		return this.authService.currentUser(id)
	}

	@Get('/refresh')
	async refreshTokenHandler(
		@Req() req: Request,
		@Res({ passthrough: true }) res: Response
	) {
		const token = req.cookies.refresh_token

		if (!token) throw new ForbiddenException('No refresh_token provided')

		const data = await this.authService.refreshToken(token)

		res.cookie('refresh_token', data.tokens.refreshToken, {
			httpOnly: true,
			sameSite: 'lax',
			maxAge: 7 * 24 * 60 * 60 * 1000
		})

		return { token: data.tokens.accessToken }
	}
}
