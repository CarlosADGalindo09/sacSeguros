import { IsNotEmpty, IsNumber, IsPositive } from "class-validator"

export class CreateTipoCambioDto {
    @IsNotEmpty() 
    @IsNumber()
    @IsPositive()
    idMonedaTC:number

    @IsNotEmpty()  
    importeTC:number
}
