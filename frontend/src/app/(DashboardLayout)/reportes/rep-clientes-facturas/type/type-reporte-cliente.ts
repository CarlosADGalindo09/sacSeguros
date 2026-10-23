//CANTIDAD DE FACTURAS Y MONTO FACTURADO (CON IVA) DE UN CLIENTE
export interface tipoDataReporteCliente {
  idCliente: number;
  nomCliente: string;
  rfcC: string;
  cantidadFacturas: number;
  montoFacturado: number;
}

export type tipoEstatusReporteCliente = "todas" | "pagadas" | "pendientes";

export interface tipoFiltrosReporteCliente {
  //AAAA-MM-DD
  fechaDesde?: string;
  fechaHasta?: string;
  estatus: tipoEstatusReporteCliente;
}
