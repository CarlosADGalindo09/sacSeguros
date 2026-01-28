export interface tipoDataDomicilioCliente {
  idDomicilioCliente?: number;
  idClienteDC?:number| null; //este
  codigoPostalDC?:string | null; //este
  paisDC?:string; //este
  estadoDC?:string; //este
  municipioDC?:string; //este
  coloniaDC?:string;
  calleDC?:string;
  numExteriorDC?:string;
  numInteriorDC?:string;
  diasVencimientoDC?: number | string | null;
  defaultDC?: boolean | number;
  acciones?: any;
}