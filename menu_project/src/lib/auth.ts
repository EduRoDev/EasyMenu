import 'dotenv/config';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { magicLink } from 'better-auth/plugins';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export const auth = betterAuth({
    baseURL: process.env.BETTER_AUTH_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    
    trustedOrigins: [
        process.env.FRONTEND_URL ?? 'http://localhost:5173',
    ],

    database: prismaAdapter(prisma, {
        provider: 'postgresql',
    }),

    user: {
        modelName: 'users',
        additionalFields: {
            last_name: { type: 'string', required: false },
            phone: { type: 'string', required: false },
            role: { type: 'string', required: false, defaultValue: 'USER' },
        },
    },

    session: {
        modelName: 'sessions',
        fields: {
            ipAddress: 'ipLocation',
        },
    },

    account: {
        modelName: 'accounts',
    },

    emailAndPassword: {
        enabled: true,
        minPasswordLength: 8,
    },

    socialProviders: {
        google: {
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        },
    },

    plugins: [
        magicLink({
            sendMagicLink: async ({ email, url }) => {
                console.log(`Magic link para ${email}: ${url}`);
            },
        }),
    ],

    hooks: {},
});