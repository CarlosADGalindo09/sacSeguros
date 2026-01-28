import {IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength, MinLength } from "class-validator";

export class UpdateContenedorMercanciaDto {
    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El numero del contenedor debe tener minimo 1 caracteres'})
    @MaxLength(25,{message: 'El numero del contenedor debe tener maximo 25 caracteres'})
    numContenedorCSM:string;

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idContenedorCSM:number;
}
