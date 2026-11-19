export type tipoBeneficiarioComision = "distribuidor" | "comisionista";

//DISTRIBUIDOR O COMISIONISTA QUE SE PUEDE ELEGIR EN EL FILTRO
export interface tipoDataBeneficiarioComision {
  tipo: tipoBeneficiarioComision;
  id: number;
  nombre: string;
}

//COMISION QUE LE TOCA A UN DISTRIBUIDOR O COMISIONISTA POR UN SEGURO
export interface tipoDataComisionSeguro extends tipoDataBeneficiarioComision {
  comision: number;
}

//SEGURO QUE GENERA COMISION
export interface tipoDataSolicitudComision {
  idSeguro: number;
  idCliente: number;
  idTipoSolicitudSeg: number;
  tipoSolicitud: string;
  //AAAA-MM-DD HH:MM:SS
  fechaCertificado: string;
  costoMercanciaMxnSeg: number;
  cuotaAsignadaClienteSeg: number;
  isCuotaMinimaSeg: boolean;
  subtotalClienteSeg: number;
  tipoContenedor: string | null;
  numOperacionSafelinkSeg: string | null;
  numSeguridadSafelinkSeg: string | null;
  nomCliente: string;
  rfcC: string;
  nomClienteBase: string | null;
  subtotalProveedorSeg: number;
  comisionTotal: number;
  utilidadSac: number;
  comisiones: tipoDataComisionSeguro[];
}

export interface tipoDataResumenBeneficiario extends tipoDataBeneficiarioComision {
  totalSolicitudes: number;
  totalComision: number;
}

export interface tipoDataReporteComisiones {
  resumen: {
    totalSolicitudes: number;
    totalComisiones: number;
    totalProveedor: number;
    utilidadSac: number;
  };
  solicitudes: tipoDataSolicitudComision[];
  beneficiarios: tipoDataResumenBeneficiario[];
}

export interface tipoFiltrosComisiones {
  //AAAA-MM-DD
  fechaDesde: string;
  fechaHasta: string;
  idsDistribuidores: number[];
  idsComisionistas: number[];
}
