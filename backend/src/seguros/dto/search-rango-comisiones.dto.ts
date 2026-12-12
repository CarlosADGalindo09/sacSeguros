import {
  IsArray,
  ArrayNotEmpty,
  IsDateString,
  ValidateNested,
  IsInt,
} from 'class-validator';
import { Type } from 'class-transformer';

export class OpcionDto {
  @IsInt()
  id!: number;

  @IsInt()
  idTipo!: number;
}

export class SearchRangoComisiones {
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => OpcionDto)
  opciones!: OpcionDto[];

  @IsDateString()
  fechaInicio!: string;

  @IsDateString()
  fechaFin!: string;
}
