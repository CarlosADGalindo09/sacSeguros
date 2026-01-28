import { IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength, MinLength } from "class-validator"

export class UpdateDistribuidoresDto{

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El nombre debe tener minimo 1 caracteres'})
    @MaxLength(60,{message: 'El nombre debe tener maximo 60 caracteres'})
    nomDistribuidor:string;

    @IsNotEmpty()
    cuotaBasicaNormalD:number;
    
    @IsNotEmpty()
    cuotaBasicaVariosD:number;

    @IsNotEmpty()
    cuotaBasicaMotoD:number;

    @IsNotEmpty()
    cuotaBasicaVidrioD:number;

    @IsNotEmpty()
    cuotaBasicaMineralesD:number;

    @IsNotEmpty()
    cuotaTodoRiesgoNormalD:number;

    @IsNotEmpty()
    cuotaTodoRiesgoVariosD:number;

    @IsNotEmpty()
    cuotaTodoRiesgoMotoD:number;

    @IsNotEmpty()
    cuotaTodoRiesgoVidrioD:number;

    @IsNotEmpty()
    cuotaTodoRiesgoMineralesD:number;
}
