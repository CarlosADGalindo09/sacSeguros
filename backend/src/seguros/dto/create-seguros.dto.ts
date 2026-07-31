import { IsDate, IsOptional, IsTimeZone, IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength, MinLength } from "class-validator";

export class CreateSegurosDto {

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idProveedorSeg!:number;

    @IsNotEmpty()
    @IsNumber()
    idClienteBaseSeg!:number;

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idBeneficiarioSeg!:number;
    
    @IsOptional()
    nomBeneficiarioDosSeg!:string;

    @IsNotEmpty()
    @IsString()
    numGuiaSeg!:string;

    @IsOptional()
    idCargaViajaSeg!:number;

    @IsOptional()
    idCargaViajaDosSeg!:number;

    @IsOptional()
    remolqueFullSeg!:number; //si/no

    @IsOptional()
    cargaSobredimensionadaSeg!:number; //si/no

    @IsOptional()
    aseguraContenedorSeg!:number;    //si/no

    @IsOptional()
    fechaCoberturaSeg!:string;

    @IsOptional()
    horaCoberturaSeg!:string;

    @IsOptional()
    fechaLlegadaSeg!:string;

    @IsOptional()
    numCajaSeg!:string;

    @IsOptional()
    calcularCajaSeg!:number;

    @IsOptional()
    numContenedorUnoSeg!:string;

    @IsOptional()
    idTipoContenedorUnoSeg!:number;

    @IsOptional()
    idCantidadContenedorUnoSeg!:number;

    @IsOptional()
    calcularContenedorUnoSeg!:number;

    @IsOptional()
    numContenedorDosSeg!:string;

    @IsOptional()
    idTipoContenedorDosSeg!:number;

    @IsOptional()
    idCantidadContenedorDosSeg!:number;

    @IsOptional()
    calcularContenedorDosSeg!:number;

    @IsOptional()
    nomLineaTransporteSeg!:string;

    @IsOptional()
    idLineaTransporteSeg!:number;

    @IsOptional()
    idVehiculoSeg!:number;

    @IsOptional()
    placasSeg!:string;

    @IsOptional()
    marcaSeg!:string;

    @IsOptional()
    serieSeg!:string;

    @IsOptional()
    colorSeg!:string;

    @IsOptional()
    modeloSeg!:string;

    @IsOptional()
    aceptoModeloSeg!:number;   //si/no

    @IsOptional()
    motorSeg!:string;

    @IsOptional()
    nomChoferSeg!:string;

    @IsOptional()
    idTransporteSeg!:number;

    @IsOptional()
    idBuqueSeg!:number;

    @IsOptional()
    numViajeBuqueSeg!:string;

    @IsOptional()
    idEmbarqueSeg!:number;

    @IsOptional()
    tieneGpsSeg!:number; //si/no

    @IsOptional()
    idTrasladoSeg!:number;

    @IsOptional()
    idPaisOrigenSeg!:number;

    @IsOptional()
    referenciaSeg!:string;

    @IsOptional()
    idPaisOrigenCoberturaSeg!:number;

    @IsOptional()
    idPaisDestinoCoberturaSeg!:number;

    @IsNotEmpty()
    @IsNumber()
    idEstadoOrigenCoberturaSeg!:number;

    @IsNotEmpty()
    @IsNumber()
    idEstadoDestinoCoberturaSeg!:number;

    @IsNotEmpty()
    @IsString()
    municipioOrigenCoberturaSeg?:string;

    @IsNotEmpty()
    @IsString()
    municipioDestinoCoberturaSeg?:string;

    @IsOptional()
    redondoSeg!:number; //si/no

    @IsOptional()
    idPaisDestinoRedondoSeg!:number;

    @IsOptional()
    idEstadoDestinoRedondoSeg!:number;

    @IsOptional()
    ciudadDestinoRedondoSeg!:string;

    @IsOptional()
    idUbicacionBienesSeg!:number;

    @IsOptional()
    idPuertoCargaSeg!:number;

    @IsOptional()
    idPuertoDescargaSeg!:number;

    @IsOptional()
    rutaViajeSeg!:string;

    @IsOptional()
    mercanciaSeg!:string;

    @IsOptional()
    idMercanciaSeg!:number;

    @IsOptional()
    idEmpaqueSeg!:number;

    @IsOptional()
    idMonedaSeg!:number;

    @IsOptional()   
    costoMercanciaSeg!:number;

    @IsOptional()   
    tipoCambioMxnSeg!:number;

    @IsOptional()   
    costoMercanciaMxnSeg!:number;

    @IsOptional()   
    costoIncrementalMxnSeg!:number;

    @IsOptional()   
    incrementalSeg?:number;

    @IsOptional()
    estadoMercanciaSeg!:number;   //si/no

    @IsOptional()
    seguroContratadoSeg!:number;   //basico/todoriesgo

    @IsOptional()   
    cuotaAsignadaProvSeg!:number;

    @IsOptional()   
    gastoExpedicionProvSeg!:number;

    @IsOptional()   
    primaNetaMercanciaProvSeg!:number; 
        
    @IsOptional()  
    cuotaAsignadaContenedorProvSeg!:number; 

    @IsOptional()  
    gastoExpedicionContenedorProvSeg!:number; 
    
    @IsOptional()  
    valorMaximoContenedorUnoProvSeg!:number; 
    
    @IsOptional()  
    valorMaximoContenedorDosProvSeg!:number; 
    
    @IsOptional()  
    costoContenedorUnoProvSeg!:number; 
    
    @IsOptional()  
    costoContenedorDosProvSeg!:number; 
        
    @IsOptional()  
    costoPrimaNetaContenedorProvSeg!:number; 
        
    @IsOptional()  
    costoPrimaNetaAgenteProvSeg!:number; 

    @IsOptional() 
    ivaAsignadoSeg!:number; 

    @IsOptional() 
    ivaPrimaTotalProvSeg!:number; 
    
    @IsOptional()  
    costoPrimaTotalProvSeg!:number; 
        
    @IsOptional()  
    costoContenedorUnoClienteSeg!:number; 
    
    @IsOptional()  
    costoContenedorDosClienteSeg!:number; 
    
    @IsOptional()  
    cuotaAsignadaClienteSeg!:number; 
    
    @IsOptional() 
    costoPrimaCobradaSinIvaSeg!:number; 

    @IsOptional() 
    ivaPrimaCobradaClienteSeg!:number; 

    @IsOptional() 
    costoPrimaCobradaClienteSeg!:number;

    @IsOptional()
    idCarreteraSeg!:number;

    @IsOptional()
    observacionSeg!:string;

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idClienteSeg!:number;

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idDomicilioClienteSeg!:number;
    
    @IsOptional() 
    idCoberturaMercanciaSeg!:number;

    @IsOptional() 
    idCoberturaContenedorSeg!:number;

    @IsOptional() 
    idDeducibleMercanciaSeg!:number;

    @IsOptional() 
    idDeducibleContenedorSeg!:number;

    @IsNotEmpty()
    @IsNumber()
    idAseguradoSeg!:number;

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idTipoSolicitudSeg!:number;

    @IsNotEmpty()
    @IsNumber()
    idUsuarioSeg!:number;

    @IsNotEmpty()
    @IsNumber()
    idEstatusSeg!:number;

    @IsOptional() 
    idSeguroSafeLinkSeg!:number;

    @IsOptional() 
    numOperacionSafeLinkSeg!:string;

    @IsOptional() 
    numSeguridadSafeLinkSeg!:string;
}
