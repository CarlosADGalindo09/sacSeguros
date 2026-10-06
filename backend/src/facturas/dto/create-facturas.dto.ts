import { IsNotEmpty } from "class-validator"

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
