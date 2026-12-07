import { Transform } from 'class-transformer';
import { IsBoolean, IsIn, IsOptional } from 'class-validator';

// substituir: apaga todos os horários e grava os da planilha
// turmas:     troca só as turmas que aparecem na planilha
// adicionar:  mantém o que já existe e acrescenta
export const modosImportacao = ['substituir', 'turmas', 'adicionar'] as const;
export type ModoImportacao = (typeof modosImportacao)[number];

export class ImportarHorariosQueryDto {
  @IsOptional()
  @IsIn(modosImportacao)
  modo: ModoImportacao = 'substituir';

  // validar=true confere a planilha e mostra o resultado sem gravar nada
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  validar: boolean = false;
}
