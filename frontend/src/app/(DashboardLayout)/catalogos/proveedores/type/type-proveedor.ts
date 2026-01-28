export interface tipoDataProveedor {
  idProveedor?: number;
  nomProveedor?:string;
  rfcP?:string;
  idRegimenFiscalP?:number| null; //este
  nomRegimenFiscal?:string | null;
  idFormaPagoP?:number| null; //este
  nomFromaPago?:string | null;
  correoP?:string;
  codigoPostalP?:string| null; //este
  paisP?:string; //este
  estadoP?:string; //este
  municipioP?:string; //este
  coloniaP?:string;
  calleP?:string;
  numExteriorP?:string;
  numInteriorP?:string;
  idEstatusP?:number;
  acciones?: any;
}