export interface tipoDataDistribuidor {
  idDistribuidor?: number;
  nomDistribuidor?:string;
  cuotaBasicaNormalD?: number | string | null;
  cuotaTodoRiesgoNormalD?: number | string | null;
  costoMinimoBasicaD?: number | string | null;
  costoMinimoTodoRiesgoD?: number | string | null;
  idEstatusD?:number;
  acciones?: any;
}