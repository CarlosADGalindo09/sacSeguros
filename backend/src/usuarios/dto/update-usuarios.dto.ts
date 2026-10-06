import { Transform } from "class-transformer";
import { IsEmail, IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength, MinLength, IsOptional, IsBoolean } from 'class-validator';

export class UpdateUsuariosDto {
    @IsOptional()
    @IsString()
    @MinLength(1,{message: 'El nombre debe tener minimo 1 caracteres'})
    @MaxLength(60,{message: 'El nombre debe tener maximo 60 caracteres'})
    nomUsuario?:string

    @IsOptional()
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

    @IsOptional() 
    contrasenaSafeLinkU?:string;
}
