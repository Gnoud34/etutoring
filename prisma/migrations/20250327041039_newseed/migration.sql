/*
  Warnings:

  - The primary key for the `CourseStudent` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `enrolledAt` on the `CourseStudent` table. All the data in the column will be lost.
  - You are about to drop the column `id` on the `CourseStudent` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "CourseStudent" DROP CONSTRAINT "CourseStudent_pkey",
DROP COLUMN "enrolledAt",
DROP COLUMN "id";
