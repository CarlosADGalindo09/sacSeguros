import { IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, MaxLength, MinLength } from "class-validator"

export class UpdateEmpresaDto {
    @IsOptional()
    @IsString()
    @MinLength(1,{message: 'La razon social debe tener minimo 1 caracteres'})
    @MaxLength(200,{message: 'La razon social debe tener maximo 50 caracteres'})
    
    razonSocialE?:string
    
    @IsOptional()
    @IsString()
    @MinLength(13,{message: 'El RFC debe tener 13 caracteres'})
    @MaxLength(13,{message: 'El RFC debe tener 13 caracteres'})
    rfcE?:string

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El codigo postal debe tener minimo 1 caracteres'})
    @MaxLength(5,{message: 'El codigo postal debe tener maximo 5 caracteres'})
    codigoPostalE:string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El estado debe tener minimo 1 caracteres'})
    @MaxLength(50,{message: 'El estado debe tener minimo 50 caracteres'})
    estadoE:string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El municipio debe tener minimo 1 caracteres'})
    @MaxLength(50,{message: 'El municipio debe tener minimo 50 caracteres'})
    municipioE:string;

    @IsOptional()
    @IsString()
    @MinLength(1,{message: 'La colonia debe tener minimo 1 caracteres'})
    @MaxLength(100,{message: 'La colonia debe tener maximo 100 caracteres'})
    coloniaE?:string

    @IsOptional()
    @IsString()
    @MinLength(1,{message: 'La calle debe tener minimo 1 caracteres'})
    @MaxLength(100,{message: 'La calle debe tener maximo 100 caracteres'})
    calleE?:string

    @IsOptional()
    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El numero exterior debe tener minimo 1 caracteres'})
    @MaxLength(20,{message: 'El numero exterior debe tener maximo 20 caracteres'})
    numeroExtE?:string

    @IsOptional()
    @IsString()
    @MinLength(1,{message: 'El numero interior debe tener minimo 1 caracteres'})
    @MaxLength(20,{message: 'El numero interior debe tener maximo 20 caracteres'})
    numeroIntE?:string

    @IsOptional()
    imgLogoE?:string

    @IsNotEmpty()
    cuotaMinimaBasicaSacCP:number;

    @IsNotEmpty()
    cuotaMinimaBasicaEspecialSacCP:number;

    @IsNotEmpty()
    cuotaMinimaTodoRiesgoSacCP:number;

    @IsNotEmpty()
    cuotaMinimaTodoRiesgoEspecialSacCP:number;

    @IsNotEmpty()
    cuotaContenedorSecoUnoSacCP:number;

    @IsNotEmpty()
    cuotaContenedorSecoDosSacCP:number;

    @IsNotEmpty()
    cuotaContenedorRefrigeradoSacCP:number;

    @IsNotEmpty()
    cuotaIvaCP:number;
}
