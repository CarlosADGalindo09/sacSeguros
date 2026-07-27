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
  cuotaBasicaNormalC?: number | string | null;
  cuotaTodoRiesgoNormalC?: number | string | null;
  cuotaContenedorUnoC?:number | string | null;
  cuotaContenedorDosC?:number | string | null;
  calculoCuotaBasica?: boolean;
  calcularContenedorSecoC?:number;
  costoContenedorSecoSafeC?:number | string | null;
  costoContenedorRefrigeradoSafeC?:number | string | null;
  costoContenedorIsotanqueSafeC?:number | string | null;
  costoMinimoSafeLinkC?:number | string | null;
  idEstatusC?:number;
  idUsuarioC?:number;
  defaultC?:boolean;
  acciones?: any;
}

export interface tipoDataDistribuidorCliente{
  idDistribuidorCliente?:number;
  idClienteDC?:number;
  idDistribuidorDC?:number;
  nomDistribuidor?:string;
  cuotaBasicaNormalD?: number | string | null;
  cuotaTodoRiesgoNormalD?: number | string | null;
  costoMinimoBasicaD?: number | string | null;
  costoMinimoTodoRiesgoD?: number | string | null;
  acciones?: any;
}

export interface tipoDataComisionistaCliente{
  idComisionistaCliente?:number;
  idClienteCC?:number;
  idComisionistaCC?:number;
  nomComisionista?: string;
  idEsquemaComisionCC?:number;
  nomComisionC?:string;  
  acciones?: any;
}