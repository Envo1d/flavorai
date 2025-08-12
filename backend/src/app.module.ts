import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'

import { AuthModule } from './auth/auth.module'
import configuration from './config/configuration'
import { PrismaModule } from './prisma/prisma.module'
import { RecipesModule } from './recipes/recipes.module';

@Module({
	imports: [
		ConfigModule.forRoot({
			isGlobal: true,
			load: [configuration]
		}),
		PrismaModule,
		AuthModule,
		RecipesModule
	]
})
export class AppModule {}
