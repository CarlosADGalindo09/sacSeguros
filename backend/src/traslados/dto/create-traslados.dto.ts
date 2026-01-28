import { IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator";

export class CreateTrasladosDto {
    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El nombre debe tener minimo 1 caracteres'})
    @MaxLength(100,{message: 'El nombre debe tener maximo 100 caracteres'})
    nomTraslado:string
}
