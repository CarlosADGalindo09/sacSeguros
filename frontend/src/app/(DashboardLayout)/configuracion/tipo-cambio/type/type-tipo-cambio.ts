export interface tipoDataTipoCambio {
  idTipoCambio?: number;
  idMonedaTC?: number | null;
  nomMoneda?:string;
  importeTC?:number | string | null;
  fechaAltaTC?:string;
  idEstatusTC?:number;
  acciones?: any;
}