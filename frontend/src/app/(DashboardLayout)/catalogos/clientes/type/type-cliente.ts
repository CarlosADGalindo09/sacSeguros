export interface tipoDataCliente {
  idCliente?: number;
  idClienteBaseC?:number| null; //este
  nomClienteBase?:string;
  nomCliente?:string;
  rfcC?:string;
  idRegimenFiscalC?:number| null; //este
  nomRegimenFiscal?:string | null;
  idFormaPagoC?:number| null; //este
  nomFormaPago?:string | null;
  correoC?:string;
  codigoPostalC?:string | null; //este
  idPaisC?:number | null; //este
  nomPais?:string;
  idEstadoC?:number | null; //este
  nomEstado?:string;
  municipioC?:string; //este
  coloniaC?:string;
  calleC?:string;
  numExteriorC?:string;
  numInteriorC?:string;
  diasVencimientoC?: number | string | null;
  cuotaAsignadaC?: number | string | null;
  cuotaContenedorUnoC?:number | string | null;
  cuotaContenedorDosC?:number | string | null;
  costoContenedorSecoSafeC?:number | string | null;
  costoContenedorRefrigeradoSafeC?:number | string | null;
  costoContenedorIsotanqueSafeC?:number | string | null;
  costoMinimoSafelinkC?:number | string | null;
  //SOLO LECTURA: MAYOR COSTO MINIMO > 0 DE LOS DISTRIBUIDORES ASIGNADOS (distribuidor_cliente)
  costoMinimoDistribuidorC?:number | string | null;
  idEstatusC?:number;
  idUsuarioC?:number;
  isDefaultC?:boolean;
  acciones?: any;
}

export interface tipoDataDistribuidorCliente{
  idDistribuidorCliente?:number;
  idClienteDC?:number;
  idDistribuidorDC?:number;
  nomDistribuidor?:string;
  cuotaAsignadaD?: number | string | null;
  costoMinimoSafelinkD?: number | string | null;
  acciones?: any;
}

export interface tipoDataComisionistaCliente{
  idComisionistaCliente?:number;
  idClienteCC?:number;
  idComisionistaCC?:number;
  nomComisionista?: string;
  acciones?: any;
}