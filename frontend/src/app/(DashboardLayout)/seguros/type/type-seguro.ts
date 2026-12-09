export interface tipoDataSeguro {
    idSeguro?:number
    idProveedorSeg?:number  //Este
    nomAsegurado?:string
    idTipoSolicitudSeg?:number
    idClienteBaseSeg?:number | null  //Este
    nomClienteBase?:string    
    idBeneficiarioSeg?:number | null  //Este
    idBeneficiarioSafeLink?:number | null  //Este
    nomBeneficiario?:string
    rfcB?:string
    codigoPostalB?:string
    estadoB?:string
    municipioB?:string
    coloniaB?:string
    calleB?:string
    numExteriorB?:string
    numInteriorB?:string
    nomBeneficiarioDosSeg?:string
    numGuiaSeg?:string
    fechaCoberturaSeg?:string
    horaCoberturaSeg?:string
    fechaLlegadaSeg?:string
    idTransportistaSeg?:number | null
    nomTransportista?:string
    isMonitoreoEspecializadoT?:boolean | number
    idLineaTransporteSeg?:number | null  //Este
    nomLineaTransporte?:string
    idVehiculoSeg?:number | null  //Este
    nomVehiculo?:string
    placasSeg?:string
    marcaSeg?:string
    serieSeg?:string
    colorSeg?:string
    modeloSeg?:string
    motorSeg?:string
    nomChoferSeg?:string
    idTransporteSeg?:number | null  //Este
    nomTransporte?:string
    idBuqueSeg?:number | null
    nomBuque?:string
    numViajeBuqueSeg?:string
    idEmbarqueSeg?:number | null  //Este
    nomEmbarque?:string
    isGpsSeg?:boolean
    isMalEstadoMercanciaSeg?:boolean   //si/no
    isContinuidadTransitoSeg?:boolean   //basico/todoriesgo
    idCarreteraSeg?:number   //CARRETERAS
    nomCarretera?:string
    idTrasladoSeg?:number | null  //Este
    nomTraslado?:string
    idPaisOrigenSeg?:number | null  //Este
    nomPaisOrigen?:string
    idPaisOrigenCoberturaSeg?:number | null  //Este
    nomPaisOrigenCobertura?:string
    idEstadoOrigenCoberturaSeg?:number | null  //Este
    nomEstadoOrigenCobertura?:string
    municipioOrigenCoberturaSeg?:string
    idPaisDestinoCoberturaSeg?:number | null  //Este
    nomPaisDestinoCobertura?:string
    idEstadoDestinoCoberturaSeg?:number | null  //Este
    nomEstadoDestinoCobertura?:string
    municipioDestinoCoberturaSeg?:string
    isRedondoSeg?:boolean
    idPaisDestinoRedondoSeg?:number | null
    nomPaisDestinoRedondo?:string
    idEstadoDestinoRedondoSeg?:number | null  //Este
    nomEstadoDestinoRedondo?:string
    municipioDestinoRedondoSeg?:string
    rutaViajeSeg?:string
    idUbicacionBienesSeg?:number | null  //Este
    nomUbicacionBien?:string
    idPuertoCargaSeg?:number | null
    nomPuertoCarga?:string
    idPuertoDescargaSeg?:number | null
    nomPuertoDescarga?:string
    mercanciaSeg?:string
    idComoditySeg?:number | null  //Este
    nomComodity?:string
    isCargaSobredimensionadaSeg?:boolean //si/no
    idEmpaqueSeg?:number | null  //Este
    nomEmpaque?:string
    idMonedaSeg?:number | null  //Este
    nomMoneda?:string
    costoMercanciaSeg?:number | string | null
    tipoCambioMxnSeg?:number 
    costoMercanciaMxnSeg?:number 
    incrementalSeg?:number | string | null
    isContenedorAseguradoSeg?:boolean    //si/no
    isRemolqueFullSeg?:boolean //si/no
    idTipoContenedorUnoSeg?:number | null
    numContenedorUnoSeg?:string
    idTamanoContenedorUnoSeg?:number | null
    nomTamanoContenedorUno?:string 
    idSumaAseguradaContenedorUnoSeg?:number
    sumaAseguradaContenedorUnoSeg?:number
    idTipoContenedorDosSeg?:number | null
    numContenedorDosSeg?:string
    idTamanoContenedorDosSeg?:number | null
    nomTamanoContenedorDos?:string
    idSumaAseguradaContenedorDosSeg?:number
    sumaAseguradaContenedorDosSeg?:number
    observacionSeg?:string
    idClienteSeg?:number | null  //Este
    nomCliente?:string
    rfcC?:string
    correoC?:string
    nomFormaPago?:string
    idDomicilioClienteSeg?:number | null  //Este
    codigoPostalDC?:string
    estadoDC?:string
    municipioDC?:string
    coloniaDC?:string
    calleDC?:string
    numExteriorDC?:string
    numInteriorDC?:string
    subtotalProveedorSeg?:number
    ivaTotalProveedorSeg?:number
    totalProveedorSeg?:number
    cuotaAsignadaClienteSeg?:number
    isCuotaMinimaSeg?:boolean
    ivaAsignadoSeg?:number
    subtotalClienteSeg?:number 
    ivaTotalClienteSeg?:number
    totalClienteSeg?:number
    idSeguroSafelinkSeg?:number
    numOperacionSafelinkSeg?:string
    numSeguridadSafelinkSeg?:string
    condicionObligatoriaSafelinkSeg?:string
    transporteBuqueSafelinkSeg?:string
    rutasProgramadasSafelinkSeg?:string
    caminosCuotaSafelinkSeg?:string
    telefonosCelularesSafelinkSeg?:string
    sellosCandadosSafelinkSeg?:string
    revisionExhaustivaSafelinkSeg?:string
    dimensionesCapacidadSafelinkSeg?:string
    estadiaSafelinkSeg?:string
    sistemasMonitoreoSafelinkSeg?:string
    monitoreoGpsSafelinkSeg?:string
    textoDefaultSafelinkSeg?:string
    fechaCertificadoSeg?:string
    idCotizacionSeg?:number
    idFacturaSeg?:number
    serieLocalF?:string
    folioLocalF?:string
    idUsuarioSeg?:number
    nomUsuario?:string
    fechaAltaSeg?:string
    idEstatusSeg?:number
    isFijoSeg?:boolean
    isMonitoreoSatelitalSeg?:boolean | number
    isMonitoreoEspecializadoSeg?:boolean | number
    //COSTO DEL MONITOREO SATELITAL (SIN IVA) INCLUIDO EN subtotalClienteSeg
    costoMonitoreoSatelitalSeg?:number
    acciones?:any
}
