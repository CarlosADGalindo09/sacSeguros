import { IsDate, IsOptional, IsTimeZone, IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength, MinLength } from "class-validator";

export class CreateSegurosDto {

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idClienteBaseSeg: number;

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idBeneficiarioSeg: number;
    
    @IsOptional()
    nomBeneficiarioDosSeg:string;

    @IsOptional()
    numGuiaSeg:string;

    @IsOptional()
    numContenedorSeg: string;

    @IsOptional()
    idContenedorSeg: number;

    @IsNotEmpty()
    @IsNumber()
    remolqueFullSeg:number; //si/no

    @IsNotEmpty()
    @IsNumber()
    cargaSobreDimencionadaSeg:number; //si/no

    @IsNotEmpty()
    @IsNumber()
    aseguraContenedorSeg:number;    //si/no

    @IsOptional()
    fechaCoberturaSeg:string;

    @IsOptional()
    horaCoberturaSeg:string;

    @IsOptional()
    nomLineaTransporteSeg:string;

    @IsNotEmpty()
    @IsNumber()
    idLineaTransporteSeg: number;

    @IsNotEmpty()
    @IsNumber()
    idVehiculoSeg: number;

    @IsOptional()
    placasSeg:string;

    @IsOptional()
    marcaSeg:string;

    @IsOptional()
    serieSeg:string;

    @IsOptional()
    colorSeg:string;

    @IsOptional()
    modeloSeg:string;

    @IsNotEmpty()
    aceptoModeloSeg:boolean;   //si/no

    @IsOptional()
    motorSeg:string;

    @IsOptional()
    nomChoferSeg:string;

    @IsNotEmpty()
    @IsNumber()
    idTransporteSeg: number;

    @IsNotEmpty()
    @IsNumber()
    idEmbarqueSeg: number;

    @IsNotEmpty()
    tieneGpsSeg:boolean; //si/no

    @IsNotEmpty()
    @IsNumber()
    idTrasladoSeg: number;

    @IsNotEmpty()
    @IsNumber()
    idPaisOrigenSeg: number;

    @IsOptional()
    referenciaSeg:string;

    @IsNotEmpty()
    @IsNumber()
    idPaisOrigenCoberturaSeg: number;

    @IsNotEmpty()
    @IsNumber()
    idPaisDestinoCoberturaSeg: number;

    @IsNotEmpty()
    @IsNumber()
    idEstadoOrigenCoberturaSeg: number;

    @IsNotEmpty()
    @IsNumber()
    idEstadoDestinoCoberturaSeg: number;

    @IsNotEmpty()
    @IsNumber()
    idMunicipioOrigenCoberturaSeg: number;

    @IsNotEmpty()
    @IsNumber()
    idMunicipioDestinoCoberturaSeg: number;

    @IsOptional()
    mercanciaSeg:string;

    @IsNotEmpty()
    @IsNumber()
    idMercanciaSeg: number;

    @IsNotEmpty()
    @IsNumber()
    idEmpaqueSeg: number;

    @IsOptional()
    fechaLlegadaSeg:string;

    @IsNotEmpty()
    @IsNumber()
    idMonedaSeg: number;

    @IsNotEmpty()   
    costoEmbarqueSeg:number;

    @IsNotEmpty()
    @IsNumber()
    estadoEmbarqueSeg:number;   //si/no

    @IsNotEmpty()
    @IsNumber()
    seguroContratadoSeg:number;   //basico/todoriesgo

    @IsNotEmpty()   
    cuotaAsignadaProvSeg?:number;

    @IsNotEmpty()   
    gastoExpedicionProvSeg?:number;

    @IsNotEmpty()   
    primaNetaMercanciaProvSeg?:number; 
        
    @IsNotEmpty()  
    cuotaAsignadaSecoProvSeg?:number; 
    
    @IsNotEmpty()  
    cuotaAsignadaRefrigeradoProvSeg?:number; 

    @IsNotEmpty()  
    gastoExpedicionContenedorProvSeg?:number; 
    
    @IsNotEmpty()  
    costoContenedorUnoProvSeg?:number; 
    
    @IsNotEmpty()  
    costoContenedorDosProvSeg?:number; 
        
    @IsNotEmpty()  
    costoPrimaNetaAgenteProvSeg?:number; 
    
    @IsNotEmpty()  
    costoPrimaTotalProvSeg?:number; 
        
    @IsNotEmpty()  
    costoContenedorUnoClienteSeg?:number; 
    
    @IsNotEmpty()  
    costoContenedorDosClienteSeg?:number; 
    
    @IsNotEmpty()  
    cuotaAsignadaClienteSeg?:number; 

    @IsNotEmpty() 
    costoPrimaCobradaClienteSeg?:number;

    @IsOptional()
    medidaSeguridadSeg:number;

    @IsOptional()
    observacionSeg?:string;

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idClienteSeg: number;

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idDomicilioClienteSeg: number;

    @IsNotEmpty()
    @IsNumber()
    idCertificadoSeg: number;

    @IsNotEmpty()
    @IsNumber()
    idAseguradoSeg: number;

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idTipoSeguroSeg: number;

    @IsNotEmpty()
    @IsNumber()
    idUsuarioSeg: number;
}
