export interface tipoDataCertificadoSeguro {
    idCertificadoSeguro?:number
    idSeguroCS?:number 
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
    facturaCS?:string
    urlFacturaCS?:string
    urlXlmCS?:string
    motivoCS?:string
    fechaSubioCertificadoCS?:string
    fechaAltaCS?:string
    idEstatusCS?:number
    acciones?:any
}