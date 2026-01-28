import { IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength, MinLength } from "class-validator"

export class CreateRangoComisionDto {
    
    @IsNotEmpty()
    idComisionRC: number;
    
    @IsNotEmpty()
    idTipoSeguroRC: number;

    @IsNotEmpty()
    vendidoUnoRC:number;

    @IsNotEmpty()
    vendidoDosRC:number;

    @IsNotEmpty()
    comisionRangoRC:number;

    @IsNotEmpty()
    porcentajeRangoRC:boolean;

    @IsNotEmpty()
    idUsuarioRC:number;
}
