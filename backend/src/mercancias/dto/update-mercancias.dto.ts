import { IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator";

export class UpdateMercanciasDto {
    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El nombre debe tener minimo 1 caracteres'})
    @MaxLength(200,{message: 'El nombre debe tener maximo 200 caracteres'})
    nomMercancia:string;

    @IsNotEmpty()
    idTipoMercanciaM:number
}
