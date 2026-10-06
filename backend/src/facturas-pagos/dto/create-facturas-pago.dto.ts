import { IsNotEmpty } from "class-validator"

export class CreateFacturasPagoDto {
    @IsNotEmpty()
    idFacturaFP!:number

    @IsNotEmpty()
    idComplementoPagoFP!:number

    @IsNotEmpty()
    pagoFP!:number
}
