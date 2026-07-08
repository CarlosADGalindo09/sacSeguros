export interface tipoDataCuotasProveedor {
    idCuotaProveedor?:number;
    nomCuotaProveedor?:string;
    cuotaBasicaNormalProvCP?:number | string | null;
    cuotaTodoRiesgoNormalProvCP?:number | string | null;
    cuotaExpedicionNormalProvCP?:number | string | null;
    cuotaBasicaVariosProvCP?:number | string | null;
    cuotaTodoRiesgoVariosProvCP?:number | string | null;
    cuotaExpedicionVariosProvCP?:number | string | null;
    cuotaBasicaMotoProvCP?:number | string | null;
    cuotaTodoRiesgoMotoProvCP?:number | string | null;
    cuotaExpedicionMotoProvCP?:number | string | null;
    cuotaBasicaVidrioProvCP?:number | string | null;
    cuotaTodoRiesgoVidrioProvCP?:number | string | null;
    cuotaExpedicionVidrioProvCP?:number | string | null;
    cuotaBasicaMineralesProvCP?:number | string | null;
    cuotaTodoRiesgoMineralesProvCP?:number | string | null;
    cuotaExpedicionMineralesProvCP?:number | string | null;
    cuotaContenedoresProvCP?:number | string | null;
    cuotaExpedicionContenedoresProvCP?:number | string | null;
    costoContenedorSecoUnoProvCP?:number | string | null;
    costoContenedorSecoDosProvCP?:number | string | null;
    costoContenedorRefrigeradoProvCP?:number | string | null;
    cuotaMinimaCargaProvCP?:number | string | null;
    acciones?: any;
}