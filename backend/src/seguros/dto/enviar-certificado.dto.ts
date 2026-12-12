import { Transform, Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsEmail, IsInt } from 'class-validator';

//CORREOS A LOS QUE SE MANDA EL CERTIFICADO (EL DEL CLIENTE MAS LOS QUE SE AGREGUEN)
export class EnviarCertificadoDto {
  @Type(() => Number)
  @IsInt()
  idSeguro!: number;

  @IsArray()
  @ArrayMaxSize(21, { message: 'Se pueden agregar maximo 20 correos' })
  @IsEmail({}, { each: true, message: 'Uno de los correos no es valido' })
  @Transform(({ value }) =>
    Array.isArray(value)
      ? value
          .map((correo) => String(correo).trim().toLowerCase())
          .filter(Boolean)
      : value,
  )
  emails!: string[];
}
