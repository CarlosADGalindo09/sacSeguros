import { Transform } from "class-transformer";
import { IsEmail, IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength, MinLength } from "class-validator";

export class UpdateProveedoresDto {

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El nombre debe tener minimo 1 caracteres'})
    @MaxLength(60,{message: 'El nombre debe tener maximo 60 caracteres'})
    nomProveedor:string;
    
    @IsNotEmpty()
    @IsString()
    @MinLength(13,{message: 'El RFC debe tener minimo 13 caracteres'})
    @MaxLength(13,{message: 'El RFC debe tener maximo 13 caracteres'})
    rfcP:string;

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idRegimenFiscalP:number;

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idFormaPagoP:number;

    @IsNotEmpty()
    @MinLength(1,{message: 'El correo debe tener minimo 1 caracteres'})
    @MaxLength(50,{message: 'El correo debe tener maximo 50 caracteres'})
    @IsEmail({},{message: 'El correo no es valido'})
    @Transform(({ value }) => value.toLowerCase())
    correoP:string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El codigo postal debe tener minimo 1 caracteres'})
    @MaxLength(5,{message: 'El codigo postal debe tener maximo 5 caracteres'})
    codigoPostalP:string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El pais debe tener minimo 1 caracteres'})
    @MaxLength(250,{message: 'El pais debe tener maximo 250 caracteres'})
    paisP:string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El estado debe tener minimo 1 caracteres'})
    @MaxLength(250,{message: 'El estado debe tener maximo 250 caracteres'})
    estadoP:string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El municipio debe tener minimo 1 caracteres'})
    @MaxLength(250,{message: 'El municipio debe tener maximo 250 caracteres'})
    municipioP:string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'La colonia debe tener minimo 1 caracteres'})
    @MaxLength(60,{message: 'La colonia debe tener maximo 60 caracteres'})
    coloniaP:string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'La calle debe tener minimo 1 caracteres'})
    @MaxLength(60,{message: 'La calle debe tener maximo 60 caracteres'})
    calleP:string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El num exterior debe tener minimo 1 caracteres'})
    @MaxLength(10,{message: 'El num exterior debe tener maximo 10 caracteres'})
    numExteriorP:string;

    @IsString()
    @MaxLength(10,{message: 'El num interior debe tener maximo 10 caracteres'})
    numInteriorP?:string;
}
