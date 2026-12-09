/*
  Warnings:

  - A unique constraint covering the columns `[bloco,andar,nomeSala]` on the table `salas` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `titulo` to the `salas` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `salas` ADD COLUMN `titulo` VARCHAR(191) NOT NULL,
    MODIFY `imagem` VARCHAR(191) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `salas_bloco_andar_nomeSala_key` ON `salas`(`bloco`, `andar`, `nomeSala`);
