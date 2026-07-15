export interface tipoDataCertificadoSeguro {
    idCertificadoSeguro?:number
    idSeguroCS?:number 
    idTipoSolicitudSeg?:number 
    cuotaAsignadaClienteSeg?:number
    idUsuarioCS?:number
    nomUsuario?:string
    certificadoUnoCS?:string
    archivoUnoCS?:File | null
    urlArchivoUnoCS?:string
    certificadoDosCS?:string
    archivoDosCS?:File | null
    urlArchivoDosCS?:string
    certificadoTresCS?:string
    archivoTresCS?:File | null
    urlArchivoTresCS?:string
    idFacturaCS?:number
    facturaCS?:string
    motivoCS?:string
    fechaSubioCertificadoCS?:string
    fechaAltaCS?:string
    idEstatusCS?:number
    acciones?:any
}