export interface tipoDataDomicilioCliente {
  idDomicilioCliente?: number;
  idClienteDC?:number| null; //este
  codigoPostalDC?:string | null; //este
  idPaisDC?:number| null; //este
  nomPais?:string; //este
  idEstadoDC?:number| null; //este
  nomEstado?:string; //este
  municipioDC?:string; //este
  coloniaDC?:string;
  calleDC?:string;
  numExteriorDC?:string;
  numInteriorDC?:string;
  diasVencimientoDC?: number | string | null;
  defaultDC?: boolean | number;
  acciones?: any;
}