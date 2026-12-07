/*
  Warnings:

  - You are about to drop the column `dia` on the `horarios_aula` table. All the data in the column will be lost.
  - You are about to drop the column `materia` on the `horarios_aula` table. All the data in the column will be lost.
  - You are about to drop the column `nomeCurso` on the `horarios_aula` table. All the data in the column will be lost.
  - Added the required column `dia_semana` to the `horarios_aula` table without a default value. This is not possible if the table is not empty.
  - Added the required column `disciplina` to the `horarios_aula` table without a default value. This is not possible if the table is not empty.
  - Added the required column `hora_fim` to the `horarios_aula` table without a default value. This is not possible if the table is not empty.
  - Added the required column `hora_inicio` to the `horarios_aula` table without a default value. This is not possible if the table is not empty.
  - Added the required column `turma` to the `horarios_aula` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `horarios_aula` DROP FOREIGN KEY `horarios_aula_id_sala_fkey`;

-- DropIndex
DROP INDEX `horarios_aula_id_sala_fkey` ON `horarios_aula`;

-- AlterTable
ALTER TABLE `horarios_aula` DROP COLUMN `dia`,
    DROP COLUMN `materia`,
    DROP COLUMN `nomeCurso`,
    ADD COLUMN `criada_em` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `dia_semana` INTEGER NOT NULL,
    ADD COLUMN `disciplina` VARCHAR(191) NOT NULL,
    ADD COLUMN `hora_fim` VARCHAR(5) NOT NULL,
    ADD COLUMN `hora_inicio` VARCHAR(5) NOT NULL,
    ADD COLUMN `sala_nome` VARCHAR(100) NULL,
    ADD COLUMN `turma` VARCHAR(191) NOT NULL,
    MODIFY `id_sala` INTEGER NULL,
    MODIFY `professor` VARCHAR(191) NULL;

-- CreateIndex
CREATE INDEX `horarios_aula_turma_dia_semana_hora_inicio_idx` ON `horarios_aula`(`turma`, `dia_semana`, `hora_inicio`);

-- AddForeignKey
ALTER TABLE `horarios_aula` ADD CONSTRAINT `horarios_aula_id_sala_fkey` FOREIGN KEY (`id_sala`) REFERENCES `salas`(`id_sala`) ON DELETE SET NULL ON UPDATE CASCADE;
