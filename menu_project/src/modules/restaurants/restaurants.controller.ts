import { Body, Controller, Get, Patch, Post } from '@nestjs/common';
import { RestaurantsService } from './restaurants.service';
import { AllowAnonymous, Session } from '@thallesp/nestjs-better-auth';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { UpdateRestaurantDto } from './dto/update-restaurant.dto';
import { UpdateThemeDto } from './dto/update-theme.dto';

@Controller('restaurants')
export class RestaurantsController {
    constructor(
        private readonly restaurantsService: RestaurantsService
    ) { }


    @Post()
    create(
        @Session() session: UserSession,
        @Body() dto: CreateRestaurantDto
    ) {
        return this.restaurantsService.create(session.user.id, dto)
    }


    @Get('me')
    findMine(
        @Session() session: UserSession
    ) {
        return this.restaurantsService.findMine(session.user.id)
    }

    @Patch('me')
    update(
        @Session() session: UserSession,
        @Body() dto: UpdateRestaurantDto
    ) {
        return this.restaurantsService.update(session.user.id, dto)
    }

    @Patch('me/theme')
    updateTheme(
        @Session() session: UserSession,
        @Body() dto: UpdateThemeDto
    ) {
        return this.restaurantsService.updateTheme(session.user.id, dto)
    }

    @Patch('me/published')
    togglePublished(
        @Session() session: UserSession
    ) {
        return this.restaurantsService.togglePublished(session.user.id)
    }

    @Get('public/:slug')
    @AllowAnonymous()
    getPublic(
        @Body('slug') slug: string
    ) {
        return this.restaurantsService.getPublic(slug)
    }
}
