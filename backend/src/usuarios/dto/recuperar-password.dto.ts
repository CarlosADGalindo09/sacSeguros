import { Transform } from "class-transformer";
import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator";

export class SolicitarRecuperacionDto {
    @IsNotEmpty({message: 'El correo es obligatorio'})
    @MaxLength(50,{message: 'El correo debe tener maximo 50 caracteres'})
    @IsEmail({},{message: 'El correo no es valido'})
    @Transform(({ value }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
    correoU!:string
}

export class ValidarRecuperacionDto {
    @IsNotEmpty({message: 'El enlace no es valido'})
    @IsString({message: 'El enlace no es valido'})
    @MaxLength(1000,{message: 'El enlace no es valido'})
    token!:string
}

export class RestablecerPasswordDto extends ValidarRecuperacionDto {
    //MISMAS REGLAS QUE AL CREAR EL USUARIO
    @IsNotEmpty({message: 'La contraseña es obligatoria'})
    @IsString()
    @MinLength(8,{message: 'La contraseña debe tener minimo 8 caracteres'})
    @MaxLength(15,{message: 'La contraseña debe tener maximo 15 caracteres'})
    passwordU!:string
}
