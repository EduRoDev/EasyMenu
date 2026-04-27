import { Module } from '@nestjs/common';
import { PrismaModule } from './modules/prisma/prisma.module';
import { AuthGuard, AuthModule } from '@thallesp/nestjs-better-auth';
import { auth } from './lib/auth';
import { APP_GUARD } from '@nestjs/core';
import { RestaurantsModule } from './modules/restaurants/restaurants.module';

@Module({
  imports: [PrismaModule,
    AuthModule.forRoot({
      auth
    }),
    RestaurantsModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    }
  ],
})
export class AppModule { }
