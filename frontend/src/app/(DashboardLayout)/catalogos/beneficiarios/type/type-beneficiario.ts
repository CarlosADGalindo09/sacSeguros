export interface tipoDataBeneficiario {
  idBeneficiario?: number;
  idClienteBaseB?:number| null; //este
  nomClienteBase?:string;
  nomBeneficiario?:string;
  isCopyClienteBase?:boolean;
  isCopyCliente?:boolean;
  rfcB?:string;
  correoB?:string;
  codigoPostalB?:string | null; //este
  idPaisB?:number | null; //este
  nomPais?:string;
  clavePaisB?:string | null;
  nomPaisB?:string | null;
  idEstadoB?:number | null; //este
  nomEstado?:string;
  municipioB?:string; //este
  coloniaB?:string;
  calleB?:string;
  numExteriorB?:string;
  numInteriorB?:string;
  idEstatusB?:number;
  idUsuarioB?:number;
  idBeneficiarioSafeLink?:number;
  isDeducibleSafelink?:boolean;
  //NOMBRE DEL PDF DE LA CONSTANCIA DE SITUACION FISCAL (null SI NO TIENE)
  constanciaFiscalB?:string | null;
  acciones?: any;

  //CLIENTE
  correoC?:string;
  idFormaPagoC?:number | null;
  idRegimenFiscalC?:number | null;
  diasVencimientoC?: number | string | null;
  cuotaAsignadaC?: number | string | null;
  cuotaContenedorUnoC?:number | string | null;
  cuotaContenedorDosC?:number | string | null;
  costoContenedorSecoSafeC?:number | string | null;
  costoContenedorRefrigeradoSafeC?:number | string | null;
  costoContenedorIsotanqueSafeC?:number | string | null;
  costoMinimoSafelinkC?:number | string | null;
}