import {
	BadRequestException,
	Injectable,
	NotFoundException,
	UnauthorizedException
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { JwtService } from '@nestjs/jwt'

import { hash, verify } from 'argon2'

import { LoginDto } from './dto/login.dto'
import { RegisterDto } from './dto/register.dto'

import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class AuthService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly jwt: JwtService,
		private readonly config: ConfigService
	) {}

	async register(dto: RegisterDto) {
		const existUser = await this.prisma.user.findUnique({
			where: {
				email: dto.email
			},
			select: {
				id: true
			}
		})
		if (existUser) throw new BadRequestException('User already exist')

		const user = await this.prisma.user.create({
			data: {
				email: dto.email,
				password: await hash(dto.password),
				username: dto.username
			},
			select: {
				id: true,
				username: true,
				email: true
			}
		})

		const tokens = await this.issueTokens(user.id)

		return {
			user,
			tokens
		}
	}

	async login(dto: LoginDto) {
		const user = await this.validateUser(dto)
		const tokens = await this.issueTokens(user.id)
		return {
			user: { id: user.id, email: user.email, username: user.username },
			tokens
		}
	}

	async currentUser(id: string) {
		const user = await this.prisma.user.findUnique({
			where: {
				id
			},
			select: {
				id: true,
				username: true,
				email: true
			}
		})
		if (!user) throw new NotFoundException('User not found')

		return user
	}

	async refreshToken(token: string) {
		const result = await this.jwt.verifyAsync(token)

		if (!result) throw new UnauthorizedException('Invalid refresh token')

		const user = await this.prisma.user.findUnique({
			where: {
				id: result.sub
			},
			select: {
				id: true
			}
		})

		if (!user) throw new NotFoundException('User not found')

		const tokens = await this.issueTokens(user.id)

		return { tokens }
	}

	private async validateUser(dto: LoginDto) {
		const user = await this.prisma.user.findUnique({
			where: {
				email: dto.email
			},
			select: {
				id: true,
				username: true,
				email: true,
				password: true
			}
		})
		if (!user) throw new NotFoundException('User not found')

		const isValid = await verify(user.password, dto.password)
		if (!isValid) throw new UnauthorizedException('Invalid password')

		return user
	}

	private async issueTokens(userId: string) {
		const data = { sub: userId }

		const [accessToken, refreshToken] = await Promise.all([
			this.jwt.signAsync(data, {
				expiresIn: '30m',
				secret: this.config.getOrThrow<string>('jwt')
			}),
			this.jwt.signAsync(data, {
				expiresIn: '7d',
				secret: this.config.getOrThrow<string>('jwt')
			})
		])

		return { accessToken, refreshToken }
	}
}
