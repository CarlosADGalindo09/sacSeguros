import { IsIn, IsNotEmpty, IsOptional } from "class-validator"

export class CreateFacturasDto {
    @IsNotEmpty()
    @IsIn(['PUE', 'PPD'], {message: 'El método de pago debe ser PUE o PPD'})
    metodoPagoF!:string

    @IsNotEmpty()
    idFormaPagoF!:number;

    //SOLO PARA SOLICITUDES DE SEGUROS: LAS LIBRES YA TRAEN LA CLAVE EN CADA CONCEPTO
    @IsOptional()
    idClaveProductoF?:number

    @IsNotEmpty()
    idUsoCfdiF!:number

    @IsNotEmpty()
    idFactura!:number
}
