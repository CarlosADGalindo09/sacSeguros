import { IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, MaxLength, MinLength } from "class-validator"

export class CreateCertificadoSeguroDto {
    @IsNotEmpty()
    @IsNumber()
    idSeguroCS?:number 

    @IsNotEmpty()
    @IsNumber()
    idUsuarioCS?:number

    @IsNotEmpty()
    @IsNumber()
    idEstatusCS?:number
}
