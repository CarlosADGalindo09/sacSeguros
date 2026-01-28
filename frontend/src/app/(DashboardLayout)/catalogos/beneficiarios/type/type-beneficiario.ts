export interface tipoDataBeneficiario {
  idBeneficiario?: number;
  idClienteBaseB?:number| null; //este
  nomClienteBase?:string;
  nomBeneficiario?:string;
  rfcB?:string;
  codigoPostalB?:string | null; //este
  paisB?:string; //este
  estadoB?:string; //este
  municipioB?:string; //este
  coloniaB?:string;
  calleB?:string;
  numExteriorB?:string;
  numInteriorB?:string;
  idEstatusB?:number;
  idUsuarioB?:number;
  acciones?: any;
}