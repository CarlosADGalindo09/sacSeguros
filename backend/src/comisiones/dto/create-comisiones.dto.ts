import { IsBoolean, IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength, MinLength } from "class-validator"

export class CreateComisionesDto {
    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El nombre debe tener minimo 1 caracteres'})
    @MaxLength(30,{message: 'El nombre debe tener maximo 30 caracteres'})
    nomComisionC!:string;

    @IsNotEmpty()
    idMonedaC!: number;
    
    @IsNotEmpty()
    comisionContenedorSecoC!:number;

    @IsNotEmpty()
    @IsBoolean()
    isPorcentajeContenedorSecoC!:boolean;
    
    @IsNotEmpty()
    comisionContenedorRefrigeradoC!:number;

    @IsNotEmpty()
    @IsBoolean()
    isPorcentajeContenedorRefrigeradoC!:boolean;

    @IsNotEmpty()
    comisionContenedorIsotanqueC!:number;

    @IsNotEmpty()
    @IsBoolean()
    isPorcentajeContenedorIsotanqueC!:boolean;
}
