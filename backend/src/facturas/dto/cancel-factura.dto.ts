import { IsNumber, IsOptional } from "class-validator";

export class CancelFacturaDto {
    
    @IsNumber()
    idMotivoCancelacion!:number
    
    @IsNumber()
    idFactura!:number
}