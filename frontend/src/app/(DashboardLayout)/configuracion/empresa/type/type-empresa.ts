export interface tipoDataEmpresa {
    idEmpresa?:number;
    razonSocialE?:string;
    rfcE?:string;
    codigoPostalE?:string;
    estadoE?:string;
    municipioE?:string;
    coloniaE?:string;
    calleE?:string;
    numeroExtE?:string;
    numeroIntE?:string;
    costoContenedorSecoSafeSacE?: number | string | null;
    costoContenedorRefrigeradoSafeSacE?: number | string | null;
    costoContenedorIsotanqueSafeSacE?: number | string | null;
    costoMinimoCargaSafeSacE?: number | string | null;
    cuotaIvaE?: number | string | null;
    serieE?: string;
    porcentajeComisionComisionistaE?: number | string | null;
    acciones?: any;
}