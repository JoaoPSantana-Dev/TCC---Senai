import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class ConsultarHorariosAulaDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  turma?: string;

  // 1 = segunda ... 7 = domingo
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(7)
  dia?: number;

  @IsOptional()
  @IsIn(['Matutino', 'Vespertino', 'Noturno'])
  turno?: string;

  // devolve as aulas que estão acontecendo nesse horário, por exemplo: hora=08:15
  @IsOptional()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, { message: 'hora deve ser HH:MM' })
  hora?: string;
}

export class ConsultarIntervalosDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  turma?: string;
}
