import { IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, MaxLength, MinLength } from "class-validator"

export class CreateFacturasDto {
    @IsNotEmpty()
    metodoPagoF!:string

    @IsNotEmpty()
    idFormaPagoF!:number;

    @IsNotEmpty()
    idClaveProductoF!:number

    @IsNotEmpty()
    idUsoCfdiF!:number

    @IsNotEmpty()
    idFactura!:number
}
