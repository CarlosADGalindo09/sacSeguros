import { IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator";

export class UpdateLineaTransporteDto {
    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El nombre debe tener minimo 1 caracteres'})
    @MaxLength(50,{message: 'El nombre debe tener maximo 50 caracteres'})
    nomLineaTransporte:string;
}
