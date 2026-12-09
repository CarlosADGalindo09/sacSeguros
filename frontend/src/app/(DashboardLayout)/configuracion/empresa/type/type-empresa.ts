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
    //PORCENTAJE DE COMISION DEL COMISIONISTA EN SEGUROS CON CUOTA MINIMA
    cuotaCuotaMinimaE?: number | string | null;
    //DIAS SIN ASEGURAR PARA EL AVISO AL INICIAR SESION
    diasSinAsegurarE?: number;
    //COSTO DEL MONITOREO SATELITAL (SIN IVA) PARA SEGUROS DE CARGA
    costoMonitoreoSatelitalE?: number | string | null;
    acciones?: any;
}