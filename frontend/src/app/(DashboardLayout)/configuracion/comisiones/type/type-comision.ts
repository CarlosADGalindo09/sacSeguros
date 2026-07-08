export interface tipoDataComision {
    idComision?: number;
    nomComisionC:string;
    idMonedaC: number;
    nomMoneda?: string;
    comisionContenedorSecoC:number | string | null;
    porcentajeContenedorSecoC:boolean;
    comisionContenedorRefrigeradoC:number | string | null;
    porcentajeContenedorRefrigeradoC:boolean;
    comisionContenedorIsotanqueC:number | string | null;
    porcentajeContenedorIsotanqueC:boolean;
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