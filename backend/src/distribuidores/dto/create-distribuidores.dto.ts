import {
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateDistribuidoresDto {
  @IsNotEmpty()
  @IsString()
  @MinLength(1, { message: 'El nombre debe tener minimo 1 caracteres' })
  @MaxLength(60, { message: 'El nombre debe tener maximo 60 caracteres' })
  nomDistribuidor!: string;

  @IsNotEmpty()
  cuotaAsignadaD!: number;

  @IsNotEmpty()
  costoMinimoSafelinkD!: number;
}
