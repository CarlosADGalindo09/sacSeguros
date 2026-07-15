import { IsOptional } from "class-validator";

export class UpdateFacturasDto {
    
    @IsOptional()
    fijarSeg!:number
}
