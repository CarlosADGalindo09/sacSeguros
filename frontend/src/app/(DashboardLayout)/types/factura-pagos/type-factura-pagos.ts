export interface tipoDataFacturaPagos {
  idFactura?: number;
  idTipoF?: number;
  idClienteF?: number;
  nomClienteBase?:string;
  nomCliente?:string;
  rfcC?:string;
  serieLocalF?:string;
  folioLocalF?:string;
  metodoPagoF?:string;
  subtotalF?: number;
  ivaF?: number;
  totalF?: number;
  fechaAltaF?:string;
  idEstatusF?: number;
  pagoFP?: number;
}