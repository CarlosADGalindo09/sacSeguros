export interface tipoDataBeneficiario {
  idBeneficiario?: number;
  idClienteBaseB?:number| null; //este
  nomClienteBase?:string;
  nomBeneficiario?:string;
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
  acciones?: any;
}