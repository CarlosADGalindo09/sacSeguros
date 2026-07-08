import { IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, MaxLength, MinLength } from "class-validator"

export class CreateFacturasDto {
    @IsNotEmpty()
    idSeguroF!:number

    @IsNotEmpty()
    idClienteF!:number

    @IsNotEmpty()
    serieLocalF!:string

    @IsNotEmpty()
    folioLocalF!:string

    @IsNotEmpty()
    fechaFacturaF!:string;

    @IsNotEmpty()
    idFormaPagoF!:number;

    @IsNotEmpty()
    metodoPagoF!:string

    @IsNotEmpty()
    subtotalF!:number;

    @IsNotEmpty()
    ivaF!:number;

    @IsNotEmpty()
    totalF!:number;

    @IsNotEmpty()
    idClaveProductoF!:number

    @IsNotEmpty()
    uuidF!:string;

    @IsNotEmpty()
    fechaTimbradoF!:string;

    @IsNotEmpty()
    certificadoSatF!:string;

    @IsNotEmpty()
    certificadoEmisorF!:string;

    @IsNotEmpty()
    selloCfdiF!:string;

    @IsNotEmpty()
    selloSatF!:string;

    @IsNotEmpty()
    cadenaOriginalF!:string;

    @IsNotEmpty()
    qrDataF!:string;
    
    @IsNotEmpty()
    objetoImpF!:string;

    @IsNotEmpty()
    lugarExpedicionF!:string;
}
