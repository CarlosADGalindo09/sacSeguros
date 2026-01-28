import { IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength, MinLength } from "class-validator"

export class RegisterBitacoraContenedorContenedorDto {
    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idUsuarioB:number

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El nombre debe tener minimo 1 caracteres'})
    @MaxLength(20,{message: 'El nombre debe tener maximo 20 caracteres'})
    nomTablaB:string

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idAccionB:number

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idRegistroB:number
}