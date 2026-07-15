import { IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, MaxLength, MinLength } from "class-validator";

export class UpdateCertificadoSeguroDto {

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
    idFacturaCS?:number;
    
    @IsOptional()
    facturaCS?:string;

    @IsOptional()
    motivoCS?:string;

    @IsOptional()
    fechaSubioCertificadoCS?:string;

    @IsOptional()
    idEstatusCS?:number;
}
