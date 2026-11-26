export interface tipoDataCotizacion {
    idCotizacion?: number
    idTipoCotizacionCot?:number
    idUsuarioCot?:number
    nomUsuario?:string
    folioCot?:string
    nomClienteCot?:string
    idClienteCot?:number | null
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
    //true = NO MOSTRAR LA CUOTA EN EL PDF (MYSQL LO PUEDE DEVOLVER COMO 0/1)
    isCuotaVisibleCot?:boolean | number
    fechaAltaCot?:string
    idEstatusCot?:number
    acciones?: any
}

//OPCION DEL COMBO "NOMBRE DEL AGENTE ASOCIADO": UN CLIENTE REGISTRADO O UN AGENTE CAPTURADO MANUALMENTE
export interface tipoDataAgenteCotizacion {
    tipo: 'cliente' | 'agente'
    idCliente: number | null
    nombre: string
    contacto: string | null
    telefono: string | null
    correo: string | null
    //SOLO LOS CLIENTES REGISTRADOS
    cuotaAsignada?: number | null
    costoContenedorSeco?: number | null
    costoContenedorRefrigerado?: number | null
    costoContenedorIsotanque?: number | null
}