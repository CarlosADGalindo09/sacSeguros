import { IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator";

export class CreateMercanciasDto {
    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El nombre debe tener minimo 1 caracteres'})
    @MaxLength(250,{message: 'El nombre debe tener maximo 250 caracteres'})
    nomMercancia:string;

    @IsNotEmpty()
    idTipoMercanciaM:number

    @IsNotEmpty()   
    valorMaximoM:number;

    @IsNotEmpty()
    excluidoM:boolean; //si/no
}
