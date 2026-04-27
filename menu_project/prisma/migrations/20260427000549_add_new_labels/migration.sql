/*
  Warnings:

  - The values [GITHUB] on the enum `provider` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the `menu` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[slug]` on the table `restaurants` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `slug` to the `restaurants` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "plan_type" AS ENUM ('FREE', 'PRO', 'ENTERPRISE');

-- AlterEnum
BEGIN;
CREATE TYPE "provider_new" AS ENUM ('GOOGLE', 'FACEBOOK', 'TWITTER', 'OTHER');
ALTER TABLE "sessions" ALTER COLUMN "provider" TYPE "provider_new" USING ("provider"::text::"provider_new");
ALTER TYPE "provider" RENAME TO "provider_old";
ALTER TYPE "provider_new" RENAME TO "provider";
DROP TYPE "public"."provider_old";
COMMIT;

-- DropForeignKey
ALTER TABLE "menu" DROP CONSTRAINT "menu_restaurantId_fkey";

-- DropForeignKey
ALTER TABLE "options" DROP CONSTRAINT "options_menuId_fkey";

-- AlterTable
ALTER TABLE "options" ADD COLUMN     "badge" TEXT,
ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "sortOrder" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "restaurants" ADD COLUMN     "isPublished" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "slug" TEXT NOT NULL,
ADD COLUMN     "themeConfig" JSONB NOT NULL DEFAULT '{}';

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "plan" "plan_type" NOT NULL DEFAULT 'FREE',
ADD COLUMN     "planExpiresAt" TIMESTAMP(3);

-- DropTable
DROP TABLE "menu";

-- CreateTable
CREATE TABLE "menus" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "layoutConfig" JSONB NOT NULL DEFAULT '{}',
    "restaurantId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "menus_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "restaurants_slug_key" ON "restaurants"("slug");

-- AddForeignKey
ALTER TABLE "menus" ADD CONSTRAINT "menus_restaurantId_fkey" FOREIGN KEY ("restaurantId") REFERENCES "restaurants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "options" ADD CONSTRAINT "options_menuId_fkey" FOREIGN KEY ("menuId") REFERENCES "menus"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
