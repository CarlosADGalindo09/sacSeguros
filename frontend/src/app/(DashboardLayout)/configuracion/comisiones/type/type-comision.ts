export interface tipoDataComision {
    idComision?: number;
    nomComisionC:string;
    idMonedaC: number;
    nomMoneda?: string;
    comisionContenedorSecoUnoC:number | string | null;
    porcentajeContenedorSecoUnoC:boolean;
    comisionContenedorSecoDosC:number | string | null;
    porcentajeContenedorSecoDosC:boolean;
    comisionContenedorRefrigerado:number | string | null;
    porcentajeContenedorRefrigerado:boolean;
    idEstatusC?:number;
    acciones?: any;
}

export interface tipoDataRangoComision {
    idRangoComision?: number;
    idComisionRC?: number;
    idTipoSeguroRC: number;
    vendidoUnoRC:number | string | null;
    vendidoDosRC:number | string | null;
    comisionRangoRC:number | string | null;
    porcentajeRangoRC:boolean;
    idUsuarioRC?:number;
    acciones?: any;
}