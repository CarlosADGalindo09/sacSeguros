import {IsNotEmpty, IsNumber, IsPositive } from "class-validator";

export class CreateCantidadContenedorDto {
    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idProveedorCC: number;

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idTipoContenedorCC:number;

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idMonedaCC:number;

    @IsNotEmpty()   
    sumaAseguradaCC:number;
}
