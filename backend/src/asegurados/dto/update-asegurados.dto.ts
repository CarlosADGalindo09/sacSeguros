import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class UpdateAseguradosDto {
  @IsNotEmpty()
  @IsString()
  @MinLength(1, { message: 'El nombre debe tener minimo 1 caracteres' })
  @MaxLength(50, { message: 'El nombre debe tener maximo 50 caracteres' })
  nomAsegurado!: string;

  @IsNotEmpty()
  @IsBoolean()
  isDefaultA!: boolean;
}
