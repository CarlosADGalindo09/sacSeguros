import { IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, MaxLength, MinLength } from "class-validator"

export class CreateClientesDto {

    @IsNotEmpty() 
    idClienteBaseC!:number 
    
    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El nombre debe tener minimo 1 caracteres'})
    @MaxLength(60,{message: 'El nombre debe tener maximo 60 caracteres'})
    nomCliente!:string

    @IsNotEmpty()
    @IsString()
    @MinLength(12,{message: 'El RFC debe tener minimo 12 caracteres'})
    @MaxLength(13,{message: 'El RFC debe tener maximo 13 caracteres'})
    rfcC!:string

    @IsNotEmpty() 
    @IsNumber()
    @IsPositive()
    idRegimenFiscalC!:number

    @IsNotEmpty() 
    @IsNumber()
    @IsPositive()
    idFormaPagoC!:number

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El correo debe tener minimo 1 caracteres'})
    @MaxLength(50,{message: 'El correo debe tener maximo 50 caracteres'})
    correoC!:string

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El codigo postal debe tener minimo 1 caracteres'})
    @MaxLength(10,{message: 'El codigo postal debe tener maximo 10 caracteres'})
    codigoPostalC!:string

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idPaisC!:number

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idEstadoC!:number

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El municipio debe tener minimo 1 caracteres'})
    @MaxLength(250,{message: 'El municipio debe tener maximo 250 caracteres'})
    municipioC!:string

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'La colonia debe tener minimo 1 caracteres'})
    @MaxLength(60,{message: 'La colonia debe tener maximo 60 caracteres'})
    coloniaC!:string

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'La calle debe tener minimo 1 caracteres'})
    @MaxLength(60,{message: 'La calle debe tener maximo 60 caracteres'})
    calleC!:string

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El num exterior debe tener minimo 1 caracteres'})
    @MaxLength(50,{message: 'El num exterior debe tener maximo 50 caracteres'})
    numExteriorC!:string

    @IsString()
    @MaxLength(50,{message: 'El num interior debe tener maximo 50 caracteres'})
    numInteriorC?:string

    @IsNotEmpty()
    diasVencimientoC!:number

    @IsNotEmpty()
    cuotaBasicaNormalC!:number

    @IsNotEmpty()
    cuotaTodoRiesgoNormalC!:number

    @IsNotEmpty()
    cuotaContenedorUnoC!:number

    @IsNotEmpty()
    cuotaContenedorDosC!:number

    @IsNotEmpty()
    calculoCuotaBasica!:boolean
    
    @IsNotEmpty()
    defaultC!:boolean
    
    @IsNotEmpty()
    calcularContenedorSecoC!:number
    
    @IsOptional()
    costoContenedorSecoSafeC!:number

    @IsOptional()
    costoContenedorRefrigeradoSafeC!:number

    @IsOptional()
    costoContenedorIsotanqueSafeC!:number

    @IsOptional()
    costoMinimoSafeLinkC!:number
    
    @IsNotEmpty()
    idUsuarioC!:number
}
