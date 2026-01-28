import { Transform } from "class-transformer";
import { IsEmail, IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength, MinLength } from "class-validator";

export class RegisterAuthDto {

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El nombre debe tener minimo 1 caracteres'})
    @MaxLength(60,{message: 'El nombre debe tener maximo 60 caracteres'})
    nomUsuario:string

    @IsNotEmpty()
    @MinLength(1,{message: 'El correo debe tener minimo 1 caracteres'})
    @MaxLength(50,{message: 'El correo debe tener maximo 50 caracteres'})
    @IsEmail({},{message: 'El correo no es valido'})
    @Transform(({ value }) => value.toLowerCase())
    correoU:string

    @IsNotEmpty()
    @IsString()
    @MinLength(8,{message: 'La contraseña debe tener minimo 8 caracteres'})
    @MaxLength(15,{message: 'La contraseña debe tener maximo 15 caracteres'})
    passwordU:string

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idPerfilU:number

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idEmpresaU:number

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idRolU:number
}
