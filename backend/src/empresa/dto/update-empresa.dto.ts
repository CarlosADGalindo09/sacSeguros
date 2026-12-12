import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class UpdateEmpresaDto {
  @IsNotEmpty()
  @IsString()
  @MinLength(1, { message: 'La razon social debe tener minimo 1 caracteres' })
  @MaxLength(200, {
    message: 'La razon social debe tener maximo 200 caracteres',
  })
  razonSocialE!: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(12, { message: 'El RFC debe tener minimo 12 caracteres' })
  @MaxLength(13, { message: 'El RFC debe tener maximo 13 caracteres' })
  rfcE!: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(1, { message: 'El codigo postal debe tener minimo 1 caracteres' })
  @MaxLength(10, {
    message: 'El codigo postal debe tener maximo 10 caracteres',
  })
  codigoPostalE!: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(1, { message: 'El estado debe tener minimo 1 caracteres' })
  @MaxLength(300, { message: 'El estado debe tener maximo 300 caracteres' })
  estadoE!: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(1, { message: 'El municipio debe tener minimo 1 caracteres' })
  @MaxLength(300, { message: 'El municipio debe tener maximo 300 caracteres' })
  municipioE!: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(1, { message: 'La colonia debe tener minimo 1 caracteres' })
  @MaxLength(100, { message: 'La colonia debe tener maximo 100 caracteres' })
  coloniaE!: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(1, { message: 'La calle debe tener minimo 1 caracteres' })
  @MaxLength(100, { message: 'La calle debe tener maximo 100 caracteres' })
  calleE!: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(1, { message: 'El num exterior debe tener minimo 1 caracteres' })
  @MaxLength(50, { message: 'El num exterior debe tener maximo 50 caracteres' })
  numeroExtE!: string;

  @IsOptional()
  numeroIntE?: string;

  @IsNotEmpty()
  costoContenedorSecoSafeSacE!: number;

  @IsNotEmpty()
  costoContenedorRefrigeradoSafeSacE!: number;

  @IsNotEmpty()
  costoContenedorIsotanqueSafeSacE!: number;

  @IsNotEmpty()
  costoMinimoCargaSafeSacE!: number;

  @IsNotEmpty()
  cuotaIvaE!: number;

  @IsNotEmpty()
  serieE!: number;

  @IsNotEmpty()
  porcentajeComisionComisionistaE!: number;

  @IsOptional()
  @IsNumber(
    {},
    { message: 'La cuota mínima del comisionista debe ser un número' },
  )
  @Min(0, {
    message: 'La cuota mínima del comisionista no puede ser menor a 0',
  })
  @Max(100, {
    message: 'La cuota mínima del comisionista no puede ser mayor a 100',
  })
  cuotaCuotaMinimaE?: number;

  @IsOptional()
  @IsInt({ message: 'Los días sin asegurar deben ser un número entero' })
  @Min(1, { message: 'Los días sin asegurar deben ser minimo 1' })
  @Max(365, { message: 'Los días sin asegurar deben ser maximo 365' })
  diasSinAsegurarE?: number;

  @IsOptional()
  @IsNumber(
    {},
    { message: 'El costo del monitoreo satelital debe ser un número' },
  )
  @Min(0, {
    message: 'El costo del monitoreo satelital no puede ser menor a 0',
  })
  costoMonitoreoSatelitalE?: number;
}
