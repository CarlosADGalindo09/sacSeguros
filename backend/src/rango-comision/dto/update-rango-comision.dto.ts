import { IsBoolean, IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength, MinLength } from "class-validator"

export class UpdateRangoComisionDto {
    
    @IsNotEmpty()
    idTipoSeguroRC: number;

    @IsNotEmpty()
    vendidoUnoRC:number;

    @IsNotEmpty()
    vendidoDosRC:number;

    @IsNotEmpty()
    comisionRangoRC:number;

    @IsBoolean()
    isPorcentajeRangoRC:boolean;
}
