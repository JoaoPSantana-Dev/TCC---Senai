import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

const horaValida = /^([01]\d|2[0-3]):[0-5]\d$/;

export class CreateHorarioAulaDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  turma!: string;

  // 1 = segunda ... 7 = domingo
  @IsInt()
  @Min(1)
  @Max(7)
  diaSemana!: number;

  @Matches(horaValida, { message: 'horaInicio deve ser HH:MM' })
  horaInicio!: string;

  @Matches(horaValida, { message: 'horaFim deve ser HH:MM' })
  horaFim!: string;

  @IsIn(['Matutino', 'Vespertino', 'Noturno'])
  turno!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(191)
  disciplina!: string;

  @IsOptional()
  @IsString()
  @MaxLength(191)
  professor?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  salaNome?: string;

  // ligação opcional com a tabela de salas
  @IsOptional()
  @IsInt()
  @IsPositive()
  idSala?: number;
}
