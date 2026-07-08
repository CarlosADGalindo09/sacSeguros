import {IsNotEmpty, IsNumber, IsPositive } from "class-validator";

export class UpdateCantidadContenedorDto {

    @IsNotEmpty()   
    sumaContenedorSecoUno!:number;

    @IsNotEmpty()   
    sumaContenedorSecoDos!:number;

    @IsNotEmpty()   
    sumaContenedorRefrigeradoUno!:number;

    @IsNotEmpty()   
    sumaContenedorRefrigeradoDos!:number;

    @IsNotEmpty()   
    sumaContenedorIsotanqueUno!:number;

    @IsNotEmpty()   
    sumaContenedorIsotanqueDos!:number;
}
