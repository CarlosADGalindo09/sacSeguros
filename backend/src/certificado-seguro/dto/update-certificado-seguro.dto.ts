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
    facturaCS?:string;
    
    @IsOptional()
    urlFacturaCS?:string;
    
    @IsOptional()
    urlXmlCS?:string;

    @IsOptional()
    motivoCS?:string;

    @IsOptional()
    fechaSubioCertificadoCS?:string;

    @IsOptional()
    idEstatusCS?:number;
}
