import { IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength, MinLength } from "class-validator"

export class CreateClientesDto {

    @IsNotEmpty() 
    idClienteBaseC:number; 
    
    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El nombre debe tener minimo 1 caracteres'})
    @MaxLength(60,{message: 'El nombre debe tener maximo 60 caracteres'})
    nomCliente:string;

    @IsNotEmpty()
    @IsString()
    @MinLength(13,{message: 'El RFC debe tener minimo 13 caracteres'})
    @MaxLength(13,{message: 'El RFC debe tener maximo 13 caracteres'})
    rfcC:string;

    @IsNotEmpty() 
    @IsNumber()
    @IsPositive()
    idRegimenFiscalC:number;

    @IsNotEmpty() 
    @IsNumber()
    @IsPositive()
    idFormaPagoC:number;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El correo debe tener minimo 1 caracteres'})
    @MaxLength(50,{message: 'El correo debe tener maximo 50 caracteres'})
    correoC:string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El codigo postal debe tener minimo 1 caracteres'})
    @MaxLength(10,{message: 'El codigo postal debe tener maximo 10 caracteres'})
    codigoPostalC:string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El pais debe tener minimo 1 caracteres'})
    @MaxLength(250,{message: 'El pais debe tener maximo 250 caracteres'})
    paisC:string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El estado debe tener minimo 1 caracteres'})
    @MaxLength(250,{message: 'El estado debe tener maximo 250 caracteres'})
    estadoC:string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El municipio debe tener minimo 1 caracteres'})
    @MaxLength(250,{message: 'El municipio debe tener maximo 250 caracteres'})
    municipioC:string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'La colonia debe tener minimo 1 caracteres'})
    @MaxLength(60,{message: 'La colonia debe tener maximo 60 caracteres'})
    coloniaC:string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'La calle debe tener minimo 1 caracteres'})
    @MaxLength(60,{message: 'La calle debe tener maximo 60 caracteres'})
    calleC:string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El num exterior debe tener minimo 1 caracteres'})
    @MaxLength(10,{message: 'El num exterior debe tener maximo 10 caracteres'})
    numExteriorC:string;

    @IsString()
    @MaxLength(10,{message: 'El num interior debe tener maximo 10 caracteres'})
    numInteriorC?:string;

    @IsNotEmpty()
    diasVencimientoC:number;

    @IsNotEmpty()
    cuotaBasicaNormalC:number;

    @IsNotEmpty()
    cuotaBasicaVariosC:number;

    @IsNotEmpty()
    cuotaBasicaMotoC:number;

    @IsNotEmpty()
    cuotaBasicaVidrioC:number;

    @IsNotEmpty()
    cuotaBasicaMineralesC:number;

    @IsNotEmpty()
    cuotaTodoRiesgoNormalC:number;

    @IsNotEmpty()
    cuotaTodoRiesgoVariosC:number;

    @IsNotEmpty()
    cuotaTodoRiesgoMotoC:number;

    @IsNotEmpty()
    cuotaTodoRiesgoVidrioC:number;

    @IsNotEmpty()
    cuotaTodoRiesgoMineralesC:number;

    @IsNotEmpty()
    cuotaContenedorSecoUnoC:number;

    @IsNotEmpty()
    cuotaContenedorSecoDosC:number;

    @IsNotEmpty()
    cuotaContenedorRefrigeradoC:number;

    @IsNotEmpty()
    cuotaContenedorUnoC:number;

    @IsNotEmpty()
    cuotaContenedorDosC:number;

    @IsNotEmpty()
    calculoCuotaBasica:boolean;
    
    @IsNotEmpty()
    defaultC:boolean;
    
    @IsNotEmpty()
    idUsuarioC:number;
}
