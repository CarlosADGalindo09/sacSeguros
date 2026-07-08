import { IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator"

export class UpdateCuotasProveedorDto {
    @IsNotEmpty()
    cuotaBasicaNormalProvCP:number;
    
    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El nombre debe tener minimo 1 caracteres'})
    @MaxLength(50,{message: 'El nombre debe tener maximo 50 caracteres'})
    nomCuotaProveedor:string;
    
    @IsNotEmpty()
    cuotaTodoRiesgoNormalProvCP:number;

    @IsNotEmpty()
    cuotaExpedicionNormalProvCP:number;

    @IsNotEmpty()
    cuotaBasicaVariosProvCP:number;

    @IsNotEmpty()
    cuotaTodoRiesgoVariosProvCP:number;

    @IsNotEmpty()
    cuotaExpedicionVariosProvCP:number;

    @IsNotEmpty()
    cuotaBasicaMotoProvCP:number;

    @IsNotEmpty()
    cuotaTodoRiesgoMotoProvCP:number;

    @IsNotEmpty()
    cuotaExpedicionMotoProvCP:number;

    @IsNotEmpty()
    cuotaBasicaVidrioProvCP:number;

    @IsNotEmpty()
    cuotaTodoRiesgoVidrioProvCP:number;

    @IsNotEmpty()
    cuotaExpedicionVidrioProvCP:number;

    @IsNotEmpty()
    cuotaBasicaMineralesProvCP:number;

    @IsNotEmpty()
    cuotaTodoRiesgoMineralesProvCP:number;

    @IsNotEmpty()
    cuotaExpedicionMineralesProvCP:number;

    @IsNotEmpty()
    cuotaContenedoresProvCP:number;

    @IsNotEmpty()
    cuotaExpedicionContenedoresProvCP:number;

    @IsNotEmpty()
    costoContenedorSecoUnoProvCP:number;

    @IsNotEmpty()
    costoContenedorSecoDosProvCP:number;

    @IsNotEmpty()
    costoContenedorRefrigeradoProvCP:number;

    @IsNotEmpty()
    cuotaMinimaCargaProvCP:number;
}
