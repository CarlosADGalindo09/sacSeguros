export interface tipoDataSeguro {
    idSeguro?: number;
    idClienteBaseSeg?: number | null;  //Este
    nomClienteBase?:string;    
    idBeneficiarioSeg?: number | null;  //Este
    nomBeneficiario?:string;
    rfcB?:string;
    codigoPostalB?:string;
    estadoB?:string;
    municipioB?:string;
    coloniaB?:string;
    calleB?:string;
    numExteriorB?:string;
    numInteriorB?:string;
    nomBeneficiarioDosSeg?:string;
    numGuiaSeg?:string;
    numContenedorSeg?:string;
    idContenedorSeg?:number;
    nomContenedor?:string;
    remolqueFullSeg?: number; //si/no
    cargaSobredimensionadaSeg?: number; //si/no
    aseguraContenedorSeg?: number;    //si/no
    fechaCoberturaSeg?:string;
    horaCoberturaSeg?:string;
    nomLineaTransporteSeg?:string;
    idLineaTransporteSeg?: number | null;  //Este
    nomLineaTransporte?:string;
    idVehiculoSeg?: number | null;  //Este
    nomVehiculo?:string;
    placasSeg?:string;
    marcaSeg?:string;
    serieSeg?:string;
    colorSeg?:string;
    modeloSeg?:string;
    aceptoModeloSeg?:boolean;
    motorSeg?:string;
    nomChoferSeg?:string;
    idTransporteSeg?: number | null;  //Este
    nomTransporte?:string;
    idEmbarqueSeg?: number | null;  //Este
    nomEmbarque?:string;
    tieneGpsSeg?:boolean;
    idTrasladoSeg?:number | null;  //Este
    nomTraslado?:string;
    idPaisOrigenSeg?:number | null;  //Este
    nomPaisOrigen?:string;
    referenciaSeg?:string;
    idPaisOrigenCoberturaSeg?:number | null;  //Este
    nomPaisOrigenCobertura?:string;
    idPaisDestinoCoberturaSeg?:number | null;  //Este
    nomPaisDestinoCobertura?:string;
    idEstadoOrigenCoberturaSeg?:number | null;  //Este
    nomEstadoOrigenCobertura?:string;
    idEstadoDestinoCoberturaSeg?:number | null;  //Este
    nomEstadoDestinoCobertura?:string;
    idMunicipioOrigenCoberturaSeg?:number | null;  //Este
    nomMunicipioOrigenCobertura?:string;
    idMunicipioDestinoCoberturaSeg?:number | null;  //Este
    nomMunicipioDestinoCobertura?:string;
    mercanciaSeg?:string;
    idMercanciaSeg?: number | null;  //Este
    nomMercancia?:string;
    idEmpaqueSeg?: number | null;  //Este
    nomEmpaque?:string;
    fechaLlegadaSeg?:string;
    idMonedaSeg?: number | null;  //Este
    nomMoneda?:string;
    costoEmbarqueSeg?:number | string | null;
    estadoEmbarqueSeg?: number;   //si/no
    seguroContratadoSeg?: number;   //basico/todoriesgo
    medidaSeguridadSeg?: number;   //libre/couta
    nomCarretera?:string;
    observacionSeg?:string;
    idClienteSeg?: number | null;  //Este
    nomCliente?:string;
    rfcC?:string;
    codigoPostalC?:string;
    estadoC?:string;
    municipioC?:string;
    coloniaC?:string;
    calleC?:string;
    numExteriorC?:string;
    numInteriorC?:string;
    correoC?:string;
    nomFormaPago?:string;
    idDomicilioClienteSeg?: number | null;  //Este
    nomDomicilioCliente?:string;
    idAseguradoSeg?:number;
    nomAsegurado?:string;
    idCertificadoSeg?:number;
    certificadoUnoCS?:string;
    fechaAltaCS?:string;
    idTipoSeguroSeg?: number;
    idUsuarioSeg?: number;
    nomUsuario?:string;
    fechaAltaSeg?:string;
    idEstatusSeg?:number;
    facturadaSeg?:number;
    acciones?: any;
}

export interface tipoDataContenedorSeguroMer {
    idContenedorSeguroMer?:number;
    idSeguroCSM?:number;
    numContenedorCSM?:string;
    idContenedorCSM?:number;
    nomContenedor?:string;
    idUsuarioCSM?:number;
    acciones?: any;
}

export interface tipoDataCajaSeguroMer {
    idCajaSeguroMer?:number;
    idSeguroCSM?:number;
    numCajaCSM?:string;
    tipoCajaCSM?:string;
    idUsuarioCSM?:number;
    acciones?: any;
}

/* export interface tipoDataContenedorSeguroCon {
    idContenedorSeguroCon?:number;
    idSeguroCSC?:number;
    numGuiaCSC?:string;
    numContenedorCSC?:string;
    idContenedorCSC?:number;
    nomContenedor?:string;
    fechaCoberturaCSC?:string;
    horaCoberturaCSC?:string;
    fechaLlegadaCSC?:string;
    idEstadoOrigenCoberturaCSC?: number | null;  //Este
    nomEstadoOrigenCobertura?:string;
    idEstadoDestinoCoberturaCSC?: number | null;  //Este
    nomEstadoDestinoCobertura?:string;
    idMunicipioOrigenCoberturaCSC?: number | null;  //Este
    nomMunicipioOrigenCobertura?:string;
    idMunicipioDestinoCoberturaCSC?: number | null;  //Este
    nomMunicipioDestinoCobertura?:string;
    medidaSeguridadCSC?: number;   //libre/couta
    observacionCSC?:string;
    idUsuarioCSC?:number;
    nomUsuario?:string;
    acciones?: any;
} */