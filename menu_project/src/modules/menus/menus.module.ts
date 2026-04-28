import { Module } from '@nestjs/common';
import { MenusService } from './menus.service';
import { MenusController } from './menus.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { RestaurantsModule } from '../restaurants/restaurants.module';

@Module({
  imports: [
    PrismaModule,
    RestaurantsModule
  ],
  providers: [MenusService],
  controllers: [MenusController],
  exports: [MenusService]
})
export class MenusModule { }
