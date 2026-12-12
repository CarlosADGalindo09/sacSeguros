import { CorreoNormalizado } from 'src/utils/validadores';
import { Transform } from "class-transformer";
import { IsDate, IsOptional, IsTimeZone, IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength, MinLength, IsEmail, IsBoolean, IsInt } from "class-validator";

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

    //CLIENTE REGISTRADO SELECCIONADO COMO AGENTE (NULL O AUSENTE = NOMBRE CAPTURADO MANUALMENTE)
    @IsOptional()
    @IsInt()
    @IsPositive()
    idClienteCot?:number | null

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
    @CorreoNormalizado({ permitirVacio: true })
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
    
    //true = NO MOSTRAR LA CUOTA EN EL PDF. LAS DE CONTENEDOR NO LLEVAN CUOTA, POR ESO ES OPCIONAL
    @IsOptional()
    @IsBoolean()
    isCuotaVisibleCot?:boolean
}
