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
  paisC?:string; //este
  estadoC?:string; //este
  municipioC?:string; //este
  coloniaC?:string;
  calleC?:string;
  numExteriorC?:string;
  numInteriorC?:string;
  diasVencimientoC?: number | string | null;
  cuotaBasicaNormalC?: number | string | null;
  cuotaBasicaVariosC?: number | string | null;
  cuotaBasicaMotoC?: number | string | null;
  cuotaBasicaVidrioC?: number | string | null;
  cuotaBasicaMineralesC?: number | string | null;
  cuotaTodoRiesgoNormalC?: number | string | null;
  cuotaTodoRiesgoVariosC?: number | string | null;
  cuotaTodoRiesgoMotoC?: number | string | null;
  cuotaTodoRiesgoVidrioC?: number | string | null;
  cuotaTodoRiesgoMineralesC?: number | string | null;
  cuotaContenedorSecoUnoC?: number | string | null;
  cuotaContenedorSecoDosC?: number | string | null;
  cuotaContenedorRefrigeradoC?: number | string | null;
  cuotaContenedorUnoC?:number | string | null;
  cuotaContenedorDosC?:number | string | null;
  calculoCuotaBasica?: boolean;
  idEstatusC?:number;
  idUsuarioC?:number;
  acciones?: any;
}

export interface tipoDataDistribuidorCliente{
  idDistribuidorCliente?:number;
  idClienteDC?:number;
  idDistribuidorDC?:number;
  nomDistribuidor?:string;
  cuotaBasicaNormalD?: number | string | null;
  cuotaBasicaVariosD?: number | string | null;
  cuotaBasicaMotoD?: number | string | null;
  cuotaBasicaVidrioD?: number | string | null;
  cuotaBasicaMineralesD?: number | string | null;
  cuotaTodoRiesgoNormalD?: number | string | null;
  cuotaTodoRiesgoVariosD?: number | string | null;
  cuotaTodoRiesgoMotoD?: number | string | null;
  cuotaTodoRiesgoVidrioD?: number | string | null;
  cuotaTodoRiesgoMineralesD?: number | string | null;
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