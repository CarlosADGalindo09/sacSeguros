export interface tipoDataDistribuidor {
  idDistribuidor?: number;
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
  idEstatusD?:number;
  acciones?: any;
}