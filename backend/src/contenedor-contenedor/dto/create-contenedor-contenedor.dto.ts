import {IsDate, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, MaxLength, MinLength } from "class-validator";

export class CreateContenedorContenedorDto {
    @IsNotEmpty()
    @IsNumber()
    idSeguroCSC:number;
    
    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'La guia debe tener minimo 1 caracteres'})
    @MaxLength(60,{message: 'La guia debe tener maximo 60 caracteres'})
    numGuiaCSC?:string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El numero del contenedor debe tener minimo 1 caracteres'})
    @MaxLength(25,{message: 'El numero del contenedor debe tener maximo 25 caracteres'})
    numContenedorCSC:string;

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idContenedorCSC:number;

    @IsNotEmpty()
    @IsString()
    fechaCoberturaCSC:string;

    @IsNotEmpty()
    @IsString()
    horaCoberturaCSC:string;

    @IsNotEmpty()
    @IsString()
    fechaLlegadaCSC:string;

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idEstadoOrigenCoberturaCSC: number;  //Este

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idEstadoDestinoCoberturaCSC: number;  //Este

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idMunicipioOrigenCoberturaCSC: number;  //Este

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idMunicipioDestinoCoberturaCSC: number;  //Este

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    medidaSeguridadCSC: number;   //libre/couta

    @IsOptional()
    @IsString()
    observacionCSC?:string;

    @IsNotEmpty()
    @IsNumber()
    idUsuarioCSC?:number;
}
