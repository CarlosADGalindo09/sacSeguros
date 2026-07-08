import { IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength, MinLength } from "class-validator"

export class UpdateComisionesDto {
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
    porcentajeContenedorSecoC!:boolean;
    
    @IsNotEmpty()
    comisionContenedorRefrigeradoC!:number;

    @IsNotEmpty()
    porcentajeContenedorRefrigeradoC!:boolean;

    @IsNotEmpty()
    comisionContenedorIsotanqueC!:number;

    @IsNotEmpty()
    porcentajeContenedorIsotanqueC!:boolean;
}
