import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { MenusService } from './menus.service';
import { Session } from '@thallesp/nestjs-better-auth';
import type { UserSession } from '@thallesp/nestjs-better-auth'
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';


@Controller('menus')
export class MenusController {
    constructor(
        private readonly menusService: MenusService
    ) { }

    @Post()
    create(@Session() session: UserSession, @Body() dto: CreateMenuDto) {
        return this.menusService.create(session.user.id, dto)
    }

    @Get()
    findAll(@Session() session: UserSession) {
        return this.menusService.findAll(session.user.id)
    }

    @Patch('reorder')
    reorder(
        @Session() session: UserSession,
        @Body() body: {
            orders: {
                id: string;
                sortOrder: number
            }[]
        }
    ) {
        return this.menusService.reorder(session.user.id, body.orders)
    }

    @Patch(':id')
    update(
        @Session() session: UserSession,
        @Param('id') id: string,
        @Body() dto: UpdateMenuDto
    ) {
        return this.menusService.update(session.user.id, id, dto)
    }

    @Delete(':id')
    remove(
        @Session() session: UserSession,
        @Param('id') id: string
    ) {
        return this.menusService.remove(session.user.id, id)
    }

}
