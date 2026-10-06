export interface tipoDataFactura {
    idFactura:number
    idTipoF:number
    idClienteF:number
    numOperacionSafeLinkSeg:string
    numSeguridadSafeLinkSeg:string
    nomClienteBase:string
    nomCliente:string
    rfcC:string
    correoC:string
    diasVencimientoC:number
    serieLocalF?:string
    folioLocalF?:string
    fechaFacturaF?:string
    metodoPagoF:string
    subtotalF:number
    ivaF:number
    totalF:number
    abonadoF:number
    restaF:number
    uuidF?:string
    idComplementoPagoF?:number
    fechaAltaF:string    
    idEstatusF:number
    isFijoF:boolean
    acciones?: any
}
