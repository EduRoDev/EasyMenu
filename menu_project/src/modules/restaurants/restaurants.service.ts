import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { UpdateRestaurantDto } from './dto/update-restaurant.dto';
import { UpdateThemeDto } from './dto/update-theme.dto';

@Injectable()
export class RestaurantsService {
    constructor(
        private readonly prisma: PrismaService
    ) { }

    async create(userId: string, dto: CreateRestaurantDto) {
        const existing = await this.prisma.restaurants.findUnique({
            where: { userId }
        })

        if (existing) throw new BadRequestException('User already has a restaurant')

        const slugTaken = await this.prisma.restaurants.findUnique({
            where: { slug: dto.slug }
        })

        if (slugTaken) throw new ConflictException('Slug is already taken')

        return this.prisma.restaurants.create({
            data: {
                ...dto,
                userId
            }
        })
    }

    async findMine(userId: string) {
        const restaurant = await this.prisma.restaurants.findUnique({
            where: { userId },
            include: {
                user: {
                    select: {
                        plan: true
                    }
                },
                menu: {
                    where: {
                        deletedAt: null
                    },
                    orderBy: {
                        sortOrder: 'asc'
                    },
                    include: {
                        option: {
                            where: { deletedAt: null, isActive: true },
                            orderBy: { sortOrder: 'asc' },
                        }
                    }
                }
            }
        })
        if (!restaurant) throw new NotFoundException('No restaurant found for this user')
        return restaurant
    }

    async update(userId: string, dto: UpdateRestaurantDto) {
        const restaurant = await this.findMine(userId)
        if (dto.slug && dto.slug !== restaurant.slug) {
            const slugTaken = await this.prisma.restaurants.findUnique({
                where: { slug: dto.slug }
            })
            if (slugTaken) throw new ConflictException('Slug is already taken')
        }

        return this.prisma.restaurants.update({
            where: { id: restaurant.id },
            data: {
                ...dto
            }
        })
    }

    async updateTheme(userId: string, dto: UpdateThemeDto) {
        const restaurant = await this.findMine(userId)
        return this.prisma.restaurants.update({
            where: { id: restaurant.id },
            data: {
                themeConfig: dto.themeConfig
            }
        })
    }

    async togglePublished(userId: string) {
        const restaurant = await this.findMine(userId)
        return this.prisma.restaurants.update({
            where: { id: restaurant.id },
            data: {
                isPublished: !restaurant.isPublished
            }
        })
    }

    async getPublic(slug: string) {
        const restaurant = await this.prisma.restaurants.findUnique({
            where: { slug, isPublished: true, deletedAt: null },
            include: {
                menu: {
                    where: { isActive: true, deletedAt: null },
                    orderBy: { sortOrder: 'asc' },
                    include: {
                        option: {
                            where: { isActive: true, deletedAt: null },
                            orderBy: { sortOrder: 'asc' },
                        }
                    }
                }
            }
        })

        if (!restaurant) throw new NotFoundException('Restaurant not found')
        return restaurant
    }
}
