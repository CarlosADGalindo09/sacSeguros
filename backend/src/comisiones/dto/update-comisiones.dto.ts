import { IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength, MinLength } from "class-validator"

export class UpdateComisionesDto {
    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El nombre debe tener minimo 1 caracteres'})
    @MaxLength(30,{message: 'El nombre debe tener maximo 30 caracteres'})
    nomComisionC:string;

    @IsNotEmpty()
    idMonedaC: number;
    
    @IsNotEmpty()
    comisionContenedorSecoUnoC:number;

    @IsNotEmpty()
    porcentajeContenedorSecoUnoC:boolean;
    
    @IsNotEmpty()
    comisionContenedorSecoDosC:number;

    @IsNotEmpty()
    porcentajeContenedorSecoDosC:boolean;

    @IsNotEmpty()
    comisionContenedorRefrigerado:number;

    @IsNotEmpty()
    porcentajeContenedorRefrigerado:boolean;
}
