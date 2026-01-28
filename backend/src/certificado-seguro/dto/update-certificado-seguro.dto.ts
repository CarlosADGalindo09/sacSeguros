import { IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, MaxLength, MinLength } from "class-validator";

export class UpdateCertificadoSeguroDto {

    @IsOptional()
    facturaCS?:string;

    @IsOptional()
    certificadoUnoCS?:string;

    @IsOptional()
    urlArchivoUnoCS?:string;

    @IsOptional()
    certificadoDosCS?:string;

    @IsOptional()
    urlArchivoDosCS?:string;

    @IsOptional()
    certificadoTresCS?:string;

    @IsOptional()
    urlArchivoTresCS?:string;

    @IsOptional()
    motivoCS?:string;

    @IsNotEmpty()
    fechaSubioCertificadoCS?:string;

    @IsNotEmpty()
    idEstatusCS?:number;
}
