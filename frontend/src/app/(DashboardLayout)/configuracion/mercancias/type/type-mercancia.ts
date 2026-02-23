export interface tipoDataMercancia {
  idMercancia?: number;
  nomMercancia?: string;
  idTipoMercanciaM?:number;
  nomTipoMercancia?:string;
  valorMaximoM?:number | string | null;
  excluidoM?:boolean;
  idEstatusM?:number;
  acciones?: any;
}