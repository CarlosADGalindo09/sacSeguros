import { CorreoNormalizado } from 'src/utils/validadores';
import { LONGITUD_MAXIMA_PASSWORD } from 'src/usuarios/dto/password.rules';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class LoginAuthDto {
  @IsNotEmpty()
  @MinLength(1, { message: 'El correo debe tener minimo 1 caracteres' })
  @MaxLength(50, { message: 'El correo debe tener maximo 50 caracteres' })
  @CorreoNormalizado()
  correoU: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener minimo 8 caracteres' })
  @MaxLength(LONGITUD_MAXIMA_PASSWORD, {
    message: `La contraseña debe tener maximo ${LONGITUD_MAXIMA_PASSWORD} caracteres`,
  })
  passwordU: string;
}
