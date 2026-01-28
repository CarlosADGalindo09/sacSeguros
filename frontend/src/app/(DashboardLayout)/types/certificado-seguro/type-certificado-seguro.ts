export interface tipoDataCertificadoSeguro {
    idCertificadoSeguro?: number;
    idSeguroCS?:number; 
    idProveedorCS?:number; 
    nomProveedor?:string;
    mercanciaCS?:string; 
    idMonedaCS?:number; 
    nomMoneda?:string;
    tipoCoberturaCS?: number; //basica/todo riesgo
    cuotaAplicadaCS?:number | string | null;
    facturaCS?:string;
    idUsuarioCS?:number;
    nomUsuario?:string;
    certificadoUnoCS?:string;
    archivoUnoCS?:File | null;
    urlArchivoUnoCS?:string;
    certificadoDosCS?:string;
    archivoDosCS?:File | null;
    urlArchivoDosCS?:string;
    certificadoTresCS?:string;
    archivoTresCS?:File | null;
    urlArchivoTresCS?:string;
    motivoCS?:string;
    fechaSubioCertificadoCS?:string;
    fechaAltaCS?:string;
    idEstatusCS?:number;
    acciones?: any;
}