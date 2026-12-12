import { CorreoNormalizado } from 'src/utils/validadores';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateUsuariosDto {
  @IsNotEmpty()
  @IsString()
  @MinLength(1, { message: 'El nombre debe tener minimo 1 caracteres' })
  @MaxLength(60, { message: 'El nombre debe tener maximo 60 caracteres' })
  nomUsuario!: string;

  @IsNotEmpty()
  @MinLength(1, { message: 'El correo debe tener minimo 1 caracteres' })
  @MaxLength(50, { message: 'El correo debe tener maximo 50 caracteres' })
  @CorreoNormalizado()
  correoU!: string;

  //SEG-17: YA NO SE CAPTURA LA CONTRASEÑA AL CREAR EL USUARIO; LA DEFINE EL USUARIO CON EL ENLACE QUE LE LLEGA POR CORREO

  @IsNotEmpty()
  @IsNumber()
  idPerfilU!: number;

  @IsNotEmpty()
  @IsNumber()
  idEmpresaU!: number;
}
