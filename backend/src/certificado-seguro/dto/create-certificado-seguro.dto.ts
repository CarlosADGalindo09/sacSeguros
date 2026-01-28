import { IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, MaxLength, MinLength } from "class-validator";

export class CreateCertificadoSeguroDto {
    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idSeguroCS:number; 

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idProveedorCS:number; 

    @IsOptional()
    mercanciaCS:string; 

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idMonedaCS:number; 

    @IsOptional()
    tipoCoberturaCS: number; //basica/todo riesgo

    @IsOptional() 
    cuotaAplicadaCS:number;

    @IsOptional() 
    costoEmbarqueCS:number;

    @IsNotEmpty()
    @IsNumber()
    idUsuarioCS:number;

    @IsNotEmpty()
    fechaAltaCS?:string;
}
