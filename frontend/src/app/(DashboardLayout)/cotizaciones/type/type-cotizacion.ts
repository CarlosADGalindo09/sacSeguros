export interface tipoDataCotizacion {
    idCotizacion?: number
    idTipoCotizacionCot?:number
    idUsuarioCot?:number
    nomUsuario?:string
    folioCot?:string
    nomClienteCot?:string
    mercanciaCot?:string
    transporteCot?:string
    monedaCot?:string
    estadoMercanciaCot?:string
    sobredimensionadaCot?:string
    sumaAseguradaCot?:number | string
    contactoCot?:string
    telefonoContactoCot?:string
    correoContactoCot?:string
    cuotaSeguroCot?:number | string
    costoSeguroCot?:number | string
    ivaSeguroCot?:number | string
    costoTotalSeguroCot?:number | string
    costoContenedorSecoCot?:number | string
    costoContenedorRefrigeradoCot?:number | string
    costoContenedorIsotanqueCot?:number | string
    calcularContenedorSecoCot?:number
    calcularContenedorRefrigeradoCot?:number
    calcularContenedorIsotanqueCot?:number
    isCuotaVisibleCot?:boolean
    fechaAltaCot?:string
    idEstatusCot?:number
    acciones?: any
}