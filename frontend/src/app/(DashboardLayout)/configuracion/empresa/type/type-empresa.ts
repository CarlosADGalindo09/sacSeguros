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
    cuotaMinimaBasicaSacE?: number | string | null;
    cuotaMinimaTodoRiesgoSacE?: number | string | null;
    cuotaContenedorSecoUnoSacE?: number | string | null;
    cuotaContenedorSecoDosSacE?: number | string | null;
    cuotaContenedorRefrigeradoSacE?: number | string | null;
    costoContenedorSecoSafeSacE?: number | string | null;
    costoContenedorRefrigeradoSafeSacE?: number | string | null;
    costoContenedorIsotanqueSafeSacE?: number | string | null;
    costoMinimoCargaSafeSacE?: number | string | null;
    cuotaIvaE?: number | string | null;
    serieE?: string;
    folioE?: number | string | null;
    acciones?: any;
}