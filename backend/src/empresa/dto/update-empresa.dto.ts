import { IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, MaxLength, MinLength } from "class-validator"

export class UpdateEmpresaDto {
    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'La razon social debe tener minimo 1 caracteres'})
    @MaxLength(200,{message: 'La razon social debe tener maximo 200 caracteres'})
    razonSocialE!:string

    @IsNotEmpty()
    @IsString()
    @MinLength(12,{message: 'El RFC debe tener minimo 12 caracteres'})
    @MaxLength(13,{message: 'El RFC debe tener maximo 13 caracteres'})
    rfcE!:string

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El codigo postal debe tener minimo 1 caracteres'})
    @MaxLength(10,{message: 'El codigo postal debe tener maximo 10 caracteres'})
    codigoPostalE!:string

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El estado debe tener minimo 1 caracteres'})
    @MaxLength(300,{message: 'El estado debe tener maximo 300 caracteres'})
    estadoE!:string

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El municipio debe tener minimo 1 caracteres'})
    @MaxLength(300,{message: 'El municipio debe tener maximo 300 caracteres'})
    municipioE!:string

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'La colonia debe tener minimo 1 caracteres'})
    @MaxLength(100,{message: 'La colonia debe tener maximo 100 caracteres'})
    coloniaE!:string

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'La calle debe tener minimo 1 caracteres'})
    @MaxLength(100,{message: 'La calle debe tener maximo 100 caracteres'})
    calleE!:string

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El num exterior debe tener minimo 1 caracteres'})
    @MaxLength(50,{message: 'El num exterior debe tener maximo 50 caracteres'})
    numeroExtE!:string

    @IsOptional()
    numeroIntE?:string

    @IsNotEmpty()
    cuotaMinimaBasicaSacE!:number

    @IsNotEmpty()
    cuotaMinimaTodoRiesgoSacE!:number

    @IsNotEmpty()
    cuotaContenedorSecoUnoSacE!:number

    @IsNotEmpty()
    cuotaContenedorSecoDosSacE!:number

    @IsNotEmpty()
    cuotaContenedorRefrigeradoSacE!:number

    @IsNotEmpty()
    costoContenedorSecoSafeSacE!:number

    @IsNotEmpty()
    costoContenedorRefrigeradoSafeSacE!:number

    @IsNotEmpty()
    costoContenedorIsotanqueSafeSacE!:number

    @IsNotEmpty()
    costoMinimoCargaSafeSacE!:number

    @IsNotEmpty()
    cuotaIvaE!:number

    @IsNotEmpty()
    serieE!:number

    @IsNotEmpty()
    folioE!:number
}
