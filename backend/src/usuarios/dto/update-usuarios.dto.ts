import { Transform } from "class-transformer";
import { IsEmail, IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength, MinLength, IsOptional } from 'class-validator';

export class UpdateUsuariosDto {
    @IsString()
    @MinLength(1,{message: 'El nombre debe tener minimo 1 caracteres'})
    @MaxLength(60,{message: 'El nombre debe tener maximo 60 caracteres'})
    nomUsuario?:string

    @IsString()
    @MinLength(8,{message: 'La contraseña debe tener minimo 8 caracteres'})
    @MaxLength(15,{message: 'La contraseña debe tener maximo 15 caracteres'})
    passwordU?:string

    @IsNumber()
    @IsPositive()
    idPerfilU?:number

    @IsNumber()
    idEmpresaU?:number

    @IsOptional()
    @IsNumber()
    primeraVezU?: number;
}
