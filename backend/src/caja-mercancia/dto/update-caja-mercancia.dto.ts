import { IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength, MinLength } from "class-validator";

export class UpdateCajaMercanciaDto {
    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El numero de caja debe tener minimo 1 caracteres'})
    @MaxLength(20,{message: 'El numero de caja debe tener maximo 20 caracteres'})
    numCajaCSM:string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El tipo de caja debe tener minimo 1 caracteres'})
    @MaxLength(20,{message: 'El tipo de caja debe tener maximo 20 caracteres'})
    tipoCajaCSM:string;
}
