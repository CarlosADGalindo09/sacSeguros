import { Transform } from "class-transformer";
import { IsEmail, IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength, MinLength, IsOptional } from 'class-validator';

export class UpdateUsuariosDto {
    @IsOptional()
    @IsString()
    @MinLength(1,{message: 'El nombre debe tener minimo 1 caracteres'})
    @MaxLength(60,{message: 'El nombre debe tener maximo 60 caracteres'})
    nomUsuario?:string

    @IsOptional()
    @IsString()
    @MinLength(8,{message: 'La contraseña debe tener minimo 8 caracteres'})
    @MaxLength(15,{message: 'La contraseña debe tener maximo 15 caracteres'})
    passwordU?:string

    @IsOptional()
    @IsNumber()
    @IsPositive()
    idPerfilU?:number

    @IsOptional()
    @IsNumber()
    idEmpresaU?:number

    @IsOptional()
    @IsNumber()
    primeraVezU?: number;
}
