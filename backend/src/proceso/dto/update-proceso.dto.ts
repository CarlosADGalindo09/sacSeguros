import { IsOptional } from 'class-validator';

export class UpdateProcesoDto {
    
    @IsOptional()
    fechaProceso!:string
}
