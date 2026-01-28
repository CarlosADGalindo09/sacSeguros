import { IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator";

export class CreateFormaViajaDto {
    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El nombre debe tener minimo 1 caracteres'})
    @MaxLength(20,{message: 'El nombre debe tener maximo 20 caracteres'})
    nomFormaViaja:string;
}
