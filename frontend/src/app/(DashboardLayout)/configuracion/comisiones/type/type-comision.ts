export interface tipoDataComision {
    idComision?: number;
    nomComisionC:string;
    idMonedaC: number;
    nomMoneda?: string;
    comisionContenedorSecoC:number | string | null;
    isPorcentajeContenedorSecoC:boolean;
    comisionContenedorRefrigeradoC:number | string | null;
    isPorcentajeContenedorRefrigeradoC:boolean;
    comisionContenedorIsotanqueC:number | string | null;
    isPorcentajeContenedorIsotanqueC:boolean;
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
    isPorcentajeRangoRC:boolean;
    idUsuarioRC?:number;
    acciones?: any;
}