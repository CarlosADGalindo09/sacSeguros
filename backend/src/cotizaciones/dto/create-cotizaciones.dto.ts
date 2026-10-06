import { Transform } from "class-transformer";
import { IsDate, IsOptional, IsTimeZone, IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength, MinLength, IsEmail, IsBoolean } from "class-validator";

export class CreateCotizacionesDto {
    
    @IsNotEmpty()
    @IsNumber()
    idTipoCotizacionCot!:number

    @IsNotEmpty()
    @IsNumber()
    idUsuarioCot!:number

    @IsOptional()
    folioCot?:string

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El nombre del cliente debe tener minimo 1 caracteres'})
    @MaxLength(100,{message: 'El nombre del cliente debe tener maximo 100 caracteres'})
    nomClienteCot!:string

    @IsOptional()
    mercanciaCot!:string
    
    @IsOptional()
    transporteCot!:string
    
    @IsOptional()
    monedaCot!:string

    @IsOptional()   
    sumaAseguradaCot!:number | null
    
    @IsOptional()
    estadoMercanciaCot!:string
    
    @IsOptional()
    sobredimensionadaCot!:string

    @IsOptional()
    contactoCot!:string

    @IsOptional()
    telefonoContactoCot!:string

    @IsOptional()
    @Transform(({ value }) => value.toLowerCase())
    correoContactoCot!:string

    @IsOptional()   
    cuotaSeguroCot!:number

    @IsOptional()   
    costoSeguroCot!:number | null
        
    @IsOptional()  
    ivaSeguroCot!:number | null

    @IsOptional()   
    costoTotalSeguroCot!:number | null
        
    @IsOptional()
    costoContenedorSecoCot!:number | null
    
    @IsOptional()
    costoContenedorRefrigeradoCot!:number | null
    
    @IsOptional()
    costoContenedorIsotanqueCot!:number | null
    
    @IsOptional()
    calcularContenedorSecoCot!:number | null
    
    @IsOptional()
    calcularContenedorRefrigeradoCot!:number | null
    
    @IsOptional()
    calcularContenedorIsotanqueCot!:number | null
    
    @IsBoolean()
    isCuotaVisibleCot!:boolean
}
