import {
  IsBoolean,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateTransportistasDto {
  @IsNotEmpty()
  @IsString()
  @MinLength(1, { message: 'El nombre debe tener minimo 1 caracteres' })
  @MaxLength(65, { message: 'El nombre debe tener maximo 65 caracteres' })
  nomTransportista: string;

  @IsBoolean()
  isMonitoreoEspecializadoT: boolean;
}
