DELETE FROM `horarios_aula`;

-- DropForeignKey
ALTER TABLE `horarios_aula` DROP FOREIGN KEY `horarios_aula_id_sala_fkey`;

-- nomeCurso vira a turma
ALTER TABLE `horarios_aula` CHANGE `nomeCurso` `turma` VARCHAR(191) NOT NULL;

-- o texto do dia vira dia_semana para número
ALTER TABLE `horarios_aula` DROP COLUMN `dia`;

-- a sala deixa de ser obrigatória
ALTER TABLE `horarios_aula` MODIFY `id_sala` INTEGER NULL;

-- novas colunas
ALTER TABLE `horarios_aula` ADD COLUMN `dia_semana` INTEGER NOT NULL;
ALTER TABLE `horarios_aula` ADD COLUMN `hora_inicio` VARCHAR(5) NOT NULL;
ALTER TABLE `horarios_aula` ADD COLUMN `hora_fim` VARCHAR(5) NOT NULL;
ALTER TABLE `horarios_aula` ADD COLUMN `disciplina` VARCHAR(191) NOT NULL;
ALTER TABLE `horarios_aula` ADD COLUMN `professor` VARCHAR(191) NULL;
ALTER TABLE `horarios_aula` ADD COLUMN `sala_nome` VARCHAR(100) NULL;
ALTER TABLE `horarios_aula` ADD COLUMN `criada_em` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- CreateIndex
CREATE INDEX `horarios_aula_turma_dia_semana_hora_inicio_idx` ON `horarios_aula`(`turma`, `dia_semana`, `hora_inicio`);

-- AddForeignKey
ALTER TABLE `horarios_aula` ADD CONSTRAINT `horarios_aula_id_sala_fkey` FOREIGN KEY (`id_sala`) REFERENCES `salas`(`id_sala`) ON DELETE SET NULL ON UPDATE CASCADE;
