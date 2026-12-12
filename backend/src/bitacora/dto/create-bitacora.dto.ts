import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateBitacoraDto {
  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  idUsuarioB!: number;

  @IsNotEmpty()
  @IsString()
  @MinLength(1, { message: 'El nombre debe tener minimo 1 caracteres' })
  @MaxLength(20, { message: 'El nombre debe tener maximo 20 caracteres' })
  nomTablaB!: string;

  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  idAccionB!: number;

  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  idRegistroB!: number;
}

const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;

//RANGO DE FECHAS PARA CONSULTAR LA BITACORA
export class RangoBitacoraDto {
  @IsOptional()
  @Matches(FORMATO_FECHA, {
    message: 'La fecha inicial debe tener el formato AAAA-MM-DD',
  })
  fechaDesde?: string;

  @IsOptional()
  @Matches(FORMATO_FECHA, {
    message: 'La fecha final debe tener el formato AAAA-MM-DD',
  })
  fechaHasta?: string;
}
