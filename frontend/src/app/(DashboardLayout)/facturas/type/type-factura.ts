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
    fechaAltaF:string    
    idEstatusF:number
    idMotivoCancelacionF?:number
    codigoMC?:string
    motivoCancelacion?:string
    isFijoF:boolean
    //SEGUROS: VIENE DE SOLICITUDES DE SEGURO. LIBRE: CONCEPTOS CAPTURADOS EN FACTURAS
    origenF?:string
    mensajePdfF?:string | null
    retIvaF?:number
    retIsrF?:number
    acciones?: any
}

export type tipoTasaIva = '0.16' | '0.08' | '0' | 'EXENTO'

//RENGLON DE UNA FACTURA DE CONCEPTOS LIBRES (LOS MONTOS LOS CALCULA EL BACKEND)
export interface tipoDataConceptoFactura {
    idFacturaConcepto?:number
    idClaveProducto:number
    claveProdServ:string
    claveUnidad:string
    unidad:string
    descripcion:string
    cantidad:number
    valorUnitario:number
    importe:number
    tasaIva:tipoTasaIva
    iva:number
    tasaRetIva:number
    retIva:number
    tasaRetIsr:number
    retIsr:number
}

//LO QUE SE MANDA PARA CREAR O EDITAR UNA SOLICITUD LIBRE
export interface tipoSolicitudLibre {
    idClienteF:number
    mensajePdfF?:string
    conceptos:{
        idClaveProductoF:number
        descripcion:string
        cantidad:number
        valorUnitario:number
        tasaIva:tipoTasaIva
        tasaRetIva:number
        tasaRetIsr:number
    }[]
}
