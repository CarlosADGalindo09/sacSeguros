export interface tipoDataSeguro {
    idSeguro?:number
    idProveedorSeg?:number  //Este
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
    idCargaViajaSeg?:number | null
    idCargaViajaDosSeg?:number | null
    //sumaAseguradaConSeg?:number
    remolqueFullSeg?:number //si/no
    cargaSobredimensionadaSeg?:number //si/no
    aseguraContenedorSeg?:number    //si/no
    fechaCoberturaSeg?:string
    horaCoberturaSeg?:string
    fechaLlegadaSeg?:string
    numCajaSeg?:string
    calcularCajaSeg?:number
    numContenedorUnoSeg?:string
    idTipoContenedorUnoSeg?:number
    nomContenedorUno?:string
    idCantidadContenedorUnoSeg?:number
    calcularContenedorUnoSeg?:number
    numContenedorDosSeg?:string
    idTipoContenedorDosSeg?:number
    nomContenedorDos?:string
    idCantidadContenedorDosSeg?:number
    calcularContenedorDosSeg?:number
    nomLineaTransporteSeg?:string
    idLineaTransporteSeg?:number | null  //Este
    nomLineaTransporte?:string
    idVehiculoSeg?:number | null  //Este
    nomVehiculo?:string
    placasSeg?:string
    marcaSeg?:string
    serieSeg?:string
    colorSeg?:string
    modeloSeg?:string
    aceptoModeloSeg?:number
    motorSeg?:string
    nomChoferSeg?:string
    idTransporteSeg?:number | null  //Este
    nomTransporte?:string
    idBuqueSeg?:number | null
    nomBuque?:string
    numViajeBuqueSeg?:string
    idEmbarqueSeg?:number | null  //Este
    nomEmbarque?:string
    tieneGpsSeg?:number
    idTrasladoSeg?:number | null  //Este
    nomTraslado?:string
    idPaisOrigenSeg?:number | null  //Este
    nomPaisOrigen?:string
    referenciaSeg?:string
    idPaisOrigenCoberturaSeg?:number | null  //Este
    nomPaisOrigenCobertura?:string
    idPaisDestinoCoberturaSeg?:number | null  //Este
    nomPaisDestinoCobertura?:string
    idEstadoOrigenCoberturaSeg?:number | null  //Este
    nomEstadoOrigenCobertura?:string
    idEstadoDestinoCoberturaSeg?:number | null  //Este
    nomEstadoDestinoCobertura?:string
    municipioOrigenCoberturaSeg?:string
    municipioDestinoCoberturaSeg?:string
    redondoSeg?:number | boolean
    idPaisDestinoRedondoSeg?:number | null
    nomPaisDestinoRedondo?:string
    idEstadoDestinoRedondoSeg?:number | null  //Este
    nomEstadoDestinoRedondo?:string
    ciudadDestinoRedondoSeg?:string
    idUbicacionBienesSeg?:number | null  //Este
    nomUbicacionBien?:string
    idPuertoCargaSeg?:number | null
    nomPuertoCargaSeg?:string
    idPuertoDescargaSeg?:number | null
    nomPuertoDescargaSeg?:string
    rutaViajeSeg?:string
    mercanciaSeg?:string
    idMercanciaSeg?:number | null  //Este
    nomComodity?:string
    idEmpaqueSeg?:number | null  //Este
    nomEmpaque?:string
    idMonedaSeg?:number | null  //Este
    nomMoneda?:string
    costoMercanciaSeg?:number | string | null
    costoIncrementalMxnSeg?:number
    incrementalSeg?:number | string | null
    tipoCambioMxnSeg?:number 
    costoMercanciaMxnSeg?:number 
    estadoMercanciaSeg?:number   //si/no
    seguroContratadoSeg?:number   //basico/todoriesgo
    cuotaAsignadaProvSeg?:number
    gastoExpedicionProvSeg?:number
    primaNetaMercanciaProvSeg?:number
    cuotaAsignadaContenedorProvSeg?:number
    gastoExpedicionContenedorProvSeg?:number
    valorMaximoContenedorUnoProvSeg?:number
    valorMaximoContenedorDosProvSeg?:number
    costoContenedorUnoProvSeg?:number
    costoContenedorDosProvSeg?:number
    costoPrimaNetaContenedorProvSeg?:number
    costoPrimaNetaAgenteProvSeg?:number
    ivaAsignadoSeg?:number
    ivaPrimaTotalProvSeg?:number
    costoPrimaTotalProvSeg?:number
    costoContenedorUnoClienteSeg?:number
    costoContenedorDosClienteSeg?:number
    cuotaAsignadaClienteSeg?:number
    isCuotaMinimaSeg?:number
    costoPrimaCobradaSinIvaSeg?:number 
    ivaPrimaCobradaClienteSeg?:number
    costoPrimaCobradaClienteSeg?:number
    idCarreteraSeg?:number   //CARRETERAS
    nomCarretera?:string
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
    idCoberturaMercanciaSeg?:number | null
    nomCoberturaMercancia?:string
    idCoberturaContenedorSeg?:number | null
    nomCoberturaContenedor?:string
    idDeducibleMercanciaSeg?:number | null
    nomDeducibleMercancia?:string
    idDeducibleContenedorSeg?:number | null
    nomDeducibleContenedor?:string
    idCertificadoSeg?:number
    certificadoUnoCS?:string
    fechaAltaCS?:string
    idEstatusCS?:number
    idAseguradoSeg?:number
    nomAsegurado?:string
    idTipoSolicitudSeg?:number
    idUsuarioSeg?:number
    nomUsuario?:string
    idCotizacionSeg?:number
    fechaAltaSeg?:string
    idEstatusSeg?:number
    idFacturaSeg?:number
    idSeguroSafeLinkSeg?:number
    numOperacionSafeLinkSeg?:string
    numSeguridadSafeLinkSeg?:string
    fechaCertificadoSeg?:string
    fijarSeg?:number
    acciones?:any
}