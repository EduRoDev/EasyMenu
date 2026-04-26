import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import { error } from 'console';
import { Pool } from 'pg';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
    private logger = new Logger('App - Prisma')
    constructor() {
        const pool = new Pool({ connectionString: process.env.DATABASE_URL })
        const adapter = new PrismaPg(pool)
        super({ adapter })
    }

    async onModuleInit() {
        try {
            await this.$connect();
            this.logger.log('Connected to the database')
        } catch {
            this.logger.error('Error in conection to the database')
            throw error
        }
    }

    async onModuleDestroy() {
        await this.$disconnect();
        this.logger.log('Disconnected from the database')
    }
}
