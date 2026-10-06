import { Transform } from "class-transformer";
import { IsBoolean, IsEmail, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, MaxLength, MinLength } from "class-validator"

export class CreateBeneficiariosDto {

    @IsOptional()
    idClienteBaseB?:number;
    
    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El nombre debe tener minimo 1 caracteres'})
    @MaxLength(60,{message: 'El nombre debe tener maximo 60 caracteres'})
    nomBeneficiario!:string;

    @IsNotEmpty()
    @IsString()
    @MinLength(12,{message: 'El RFC debe tener minimo 12 caracteres'})
    @MaxLength(13,{message: 'El RFC debe tener maximo 13 caracteres'})
    rfcB!:string;
    
    @IsNotEmpty()
    @MinLength(1,{message: 'El correo debe tener minimo 1 caracteres'})
    @MaxLength(50,{message: 'El correo debe tener maximo 50 caracteres'})
    @IsEmail({},{message: 'El correo no es valido'})
    @Transform(({ value }) => value.toLowerCase())
    correoB!:string

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El codigo postal debe tener minimo 1 caracteres'})
    @MaxLength(5,{message: 'El codigo postal debe tener maximo 5 caracteres'})
    codigoPostalB!:string;

    @IsNotEmpty()
    @IsNumber()
    idPaisB!:number;

    @IsNotEmpty()
    @IsNumber()
    idEstadoB!:number;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El municipio debe tener minimo 1 caracteres'})
    @MaxLength(250,{message: 'El municipio debe tener maximo 250 caracteres'})
    municipioB!:string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'La colonia debe tener minimo 1 caracteres'})
    @MaxLength(60,{message: 'La colonia debe tener maximo 60 caracteres'})
    coloniaB!:string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'La calle debe tener minimo 1 caracteres'})
    @MaxLength(60,{message: 'La calle debe tener maximo 60 caracteres'})
    calleB!:string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El num exterior debe tener minimo 1 caracteres'})
    @MaxLength(50,{message: 'El num exterior debe tener maximo 50 caracteres'})
    numExteriorB!:string;

    @IsString()
    @MaxLength(50,{message: 'El num interior debe tener maximo 50 caracteres'})
    numInteriorB?:string;
    
    @IsNotEmpty()
    idUsuarioB!:number;
    
    @IsOptional()
    idBeneficiarioSafeLink?:number;
    
    @IsNotEmpty()
    @IsBoolean()
    isCopyClienteBase?:boolean;
    
    @IsNotEmpty()
    @IsBoolean()
    isCopyCliente?:boolean;


    //CLIENTE
    @IsEmail({},{message: 'El correo no es valido'})
    @Transform(({ value }) => value.toLowerCase())
    correoC!:string

    @IsOptional()
    idRegimenFiscalC?:number

    @IsOptional()
    idFormaPagoC?:number
    
    @IsOptional()
    diasVencimientoC?:number

    @IsOptional()
    cuotaAsignadaC?:number

    @IsOptional()
    cuotaContenedorUnoC?:number

    @IsOptional()
    cuotaContenedorDosC?:number
    
    @IsOptional()
    costoContenedorSecoSafeC?:number

    @IsOptional()
    costoContenedorRefrigeradoSafeC?:number

    @IsOptional()
    costoContenedorIsotanqueSafeC?:number

    @IsOptional()
    costoMinimoSafelinkC?:number
}
