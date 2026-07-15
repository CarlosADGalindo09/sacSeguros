export interface tipoDataFactura {
    idFactura:number
    idSeguroF:number
    idClienteF:number
    numOperacionSafeLinkSeg:string
    numSeguridadSafeLinkSeg:string
    nomClienteBase:string
    nomCliente:string
    rfcC:string
    correoC:string
    diasVencimientoDC:number
    serieLocalF:string
    folioLocalF:string
    metodoPagoF:string
    subtotalF:number
    ivaF:number
    totalF:number
    uuidF:string
    fechaAltaF:string    
    idEstatusF:number
    fijarF:number
    acciones?: any
}
