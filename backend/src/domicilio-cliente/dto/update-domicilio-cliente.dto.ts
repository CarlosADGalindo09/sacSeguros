import { IsBoolean, IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength, MinLength } from "class-validator"

export class UpdateDomicilioClienteDto {
    @IsNotEmpty() 
    @IsNumber()
    @IsPositive()
    idClienteDC?:number; 

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El codigo postal debe tener minimo 1 caracteres'})
    @MaxLength(10,{message: 'El codigo postal debe tener maximo 10 caracteres'})
    codigoPostalDC?:string;

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idPaisDC:number;

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idEstadoDC:number;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El municipio debe tener minimo 1 caracteres'})
    @MaxLength(250,{message: 'El municipio debe tener maximo 250 caracteres'})
    municipioDC:string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'La colonia debe tener minimo 1 caracteres'})
    @MaxLength(60,{message: 'La colonia debe tener maximo 60 caracteres'})
    coloniaDC?:string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'La calle debe tener minimo 1 caracteres'})
    @MaxLength(60,{message: 'La calle debe tener maximo 60 caracteres'})
    calleDC?:string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El num exterior debe tener minimo 1 caracteres'})
    @MaxLength(50,{message: 'El num exterior debe tener maximo 50 caracteres'})
    numExteriorDC?:string;

    @IsString()
    @MaxLength(50,{message: 'El num interior debe tener maximo 50 caracteres'})
    numInteriorDC?:string;

    @IsNotEmpty()
    diasVencimientoDC?:number;

    @IsBoolean()
    isDefaultDC?:boolean;
}
