import { IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength, MinLength } from "class-validator"

export class CreateBitacoraDto {
    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idUsuarioB:number

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El nombre debe tener minimo 1 caracteres'})
    @MaxLength(50,{message: 'El nombre debe tener maximo 50 caracteres'})
    nomTablaB:string

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idRegistroB:number
}
