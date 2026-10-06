import { IsBoolean, IsOptional } from "class-validator";

export class UpdateFacturasDto {
    
    @IsBoolean()
    isFijoF!:boolean
}
