import { IsOptional, IsNotEmpty, IsNumber, IsPositive, IsString, IsBoolean } from "class-validator";

export class CreateSegurosDto {

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idProveedorSeg!:number;

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idTipoSolicitudSeg!:number;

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
    fechaCoberturaSeg!:string;

    @IsOptional()
    horaCoberturaSeg!:string;

    @IsOptional()
    fechaLlegadaSeg!:string;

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

    @IsBoolean()
    isGpsSeg!:boolean; //si/no

    @IsBoolean()
    isMalEstadoMercanciaSeg!:boolean;   //si/no

    @IsBoolean()
    isContinuidadTransitoSeg!:boolean;   //basico/todoriesgo

    @IsOptional()
    idCarreteraSeg!:number;
    
    @IsOptional()
    idTrasladoSeg!:number;

    @IsOptional()
    idPaisOrigenSeg!:number;

    @IsOptional()
    idPaisOrigenCoberturaSeg!:number;

    @IsOptional()
    idEstadoOrigenCoberturaSeg!:number;

    @IsOptional()
    municipioOrigenCoberturaSeg?:string;

    @IsOptional()
    idPaisDestinoCoberturaSeg!:number;

    @IsOptional()
    idEstadoDestinoCoberturaSeg!:number;

    @IsOptional()
    municipioDestinoCoberturaSeg?:string;

    @IsBoolean()
    isRedondoSeg!:boolean; //si/no

    @IsOptional()
    idPaisDestinoRedondoSeg!:number;

    @IsOptional()
    idEstadoDestinoRedondoSeg!:number;

    @IsOptional()
    municipioDestinoRedondoSeg!:string;

    @IsOptional()
    rutaViajeSeg!:string;

    @IsOptional()
    idUbicacionBienesSeg!:number;

    @IsOptional()
    idPuertoCargaSeg!:number;

    @IsOptional()
    idPuertoDescargaSeg!:number;

    @IsOptional()
    mercanciaSeg!:string;

    @IsOptional()
    idComoditySeg!:number;

    @IsBoolean()
    isCargaSobredimensionadaSeg!:boolean; //si/no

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
    incrementalSeg?:number;

    @IsBoolean()
    isContenedorAseguradoSeg!:boolean;    //si/no

    @IsBoolean()
    isRemolqueFullSeg!:boolean; //si/no

    @IsOptional()
    idTipoContenedorUnoSeg!:number;

    @IsOptional()
    numContenedorUnoSeg!:string;

    @IsOptional()
    idTamanoContenedorUnoSeg!:number;

    @IsOptional()
    idSumaAseguradaContenedorUnoSeg!:number;

    @IsOptional()
    sumaAseguradaContenedorUnoSeg!:number;

    @IsOptional()
    idTipoContenedorDosSeg!:number;

    @IsOptional()
    numContenedorDosSeg!:string;

    @IsOptional()
    idTamanoContenedorDosSeg!:number;

    @IsOptional()
    idSumaAseguradaContenedorDosSeg!:number;

    @IsOptional()
    sumaAseguradaContenedorDosSeg!:number;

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
    subtotalProveedorSeg!:number;

    @IsOptional() 
    ivaTotalProveedorSeg!:number; 
    
    @IsOptional()  
    totalProveedorSeg!:number; 
    
    @IsOptional()  
    cuotaAsignadaClienteSeg!:number; 

    @IsOptional() 
    ivaAsignadoSeg!:number; 
    
    @IsOptional() 
    subtotalClienteSeg!:number; 

    @IsOptional() 
    ivaTotalClienteSeg!:number; 

    @IsOptional() 
    totalClienteSeg!:number;

    @IsOptional() 
    idSeguroSafelinkSeg!:number;

    @IsOptional() 
    numOperacionSafelinkSeg!:string;

    @IsOptional() 
    numSeguridadSafelinkSeg!:string;

    @IsOptional() 
    condicionObligatoriaSafelinkSeg!:string;

    @IsOptional() 
    transporteBuqueSafelinkSeg!:string;

    @IsOptional() 
    rutasProgramadasSafelinkSeg!:string;

    @IsOptional() 
    caminosCuotaSafelinkSeg!:string;

    @IsOptional() 
    sellosCandadosSafelinkSeg!:string;

    @IsOptional() 
    telefonosCelularesSafelinkSeg!:string;

    @IsOptional() 
    revisionExhaustivaSafelinkSeg!:string;

    @IsOptional() 
    dimensionesCapacidadSafelinkSeg!:string;

    @IsOptional() 
    estadiaSafelinkSeg!:string;

    @IsOptional() 
    sistemasMonitoreoSafelinkSeg!:string;

    @IsOptional() 
    monitoreoGpsSafelinkSeg!:string;

    @IsOptional() 
    textoDefaultSafelinkSeg!:string;

    @IsNotEmpty()
    @IsNumber()
    idUsuarioSeg!:number;

    @IsNotEmpty()
    @IsNumber()
    idEstatusSeg!:number;

}
