import { IsOptional, IsBoolean } from "class-validator";

export class SaveCalculoDto {
    
    @IsOptional()  
    cuotaAsignadaClienteSeg!:number; 

    @IsBoolean()  
    isCuotaMinimaSeg!:boolean 

    @IsOptional() 
    ivaAsignadoSeg!:number; 
    
    @IsOptional() 
    subtotalClienteSeg!:number; 

    @IsOptional() 
    ivaTotalClienteSeg!:number; 

    @IsOptional() 
    totalClienteSeg!:number;

    @IsOptional()
    idCotizacionSeg!:number

    @IsOptional()
    idEstatusSeg!:number

    //COSTO DEL MONITOREO SATELITAL (SIN IVA) INCLUIDO EN subtotalClienteSeg
    @IsOptional()
    costoMonitoreoSatelitalSeg?:number

}