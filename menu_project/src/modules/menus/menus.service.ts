import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RestaurantsService } from '../restaurants/restaurants.service';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';

@Injectable()
export class MenusService {

    constructor(
        private readonly prisma: PrismaService,
        private readonly restaurantsService: RestaurantsService
    ) { }

    private async getRestaurantOrFail(userId: string) {
        return this.restaurantsService.findMine(userId)
    }

    async create(userId: string, dto: CreateMenuDto) {
        const restaurant = await this.getRestaurantOrFail(userId)

        if (restaurant.user?.plan === 'FREE') {
            const count = await this.prisma.menus.count({
                where: { restaurantId: restaurant.id, deletedAt: null },
            });
            if (count >= 1) {
                throw new BadRequestException(
                    'El plan gratuito solo permite 1 menú. Actualiza a Pro para crear más.',
                );
            }
        }

        return this.prisma.menus.create({
            data: {
                ...dto,
                restaurantId: restaurant.id
            }
        })
    }


    async findAll(userId: string) {
        const restaurants = await this.getRestaurantOrFail(userId)
        return this.prisma.menus.findMany({
            where: {
                restaurantId: restaurants.id,
                deletedAt: null
            },
            orderBy: { sortOrder: 'asc' },
            include: {
                option: {
                    where: { deletedAt: null },
                    orderBy: { sortOrder: 'asc' }
                }
            }
        })
    }

    async findOneAndVerifyOwner(userId: string, menuId: string) {
        const restaurant = await this.getRestaurantOrFail(userId)

        const menu = await this.prisma.menus.findFirst({
            where: {
                id: menuId, restaurantId: restaurant.id, deletedAt: null
            }
        })

        if (!menu) throw new NotFoundException('Menu not found')
        return menu
    }


    async update(userId: string, menuId: string, dto: UpdateMenuDto) {
        const menu = await this.findOneAndVerifyOwner(userId, menuId)
        return this.prisma.menus.update({
            where: { id: menu.id },
            data: dto
        })
    }


    async remove(userId: string, menuId: string) {
        const menu = await this.findOneAndVerifyOwner(userId, menuId)
        return this.prisma.menus.update({
            where: { id: menu.id },
            data: { deletedAt: new Date() }
        })
    }

    async reorder(userId: string, orders: { id: string, sortOrder: number }[]) {
        const restaurant = await this.getRestaurantOrFail(userId)

        const menus = await this.prisma.menus.findMany({
            where: {
                id: { in: orders.map((o) => o.id) },
                restaurantId: restaurant.id,
                deletedAt: null
            }
        })

        if (menus.length !== orders.length) {
            throw new ForbiddenException("One or more menus")
        }

        await Promise.all(
            orders.map((o) =>
                this.prisma.menus.update({
                    where: { id: o.id },
                    data: { sortOrder: o.sortOrder }
                })
            )
        )

        return {
            message: 'Order updated'
        }
    }
}
