//CLIENTE CON FACTURAS PENDIENTES DE PAGO
export interface tipoDataCuentaCobrar {
  idCliente: number;
  nomCliente: string;
  rfcC: string;
  correoC: string;
  nomClienteBase: string | null;
  facturasPendientes: number;
  facturasVencidas: number;
  //SALDO PENDIENTE CON IVA
  montoPendiente: number;
}

//FACTURA PENDIENTE DE PAGO DE UN CLIENTE
export interface tipoDataFacturaPendiente {
  idFactura: number;
  //AAAA-MM-DD
  fechaFactura: string;
  serieLocalF: string | null;
  folioLocalF: string | null;
  //PPD O PUE
  metodoPagoF: string | null;
  totalF: number;
  abonadoF: number;
  restaF: number;
  //AAAA-MM-DD
  fechaVencimiento: string;
  //NEGATIVO = DIAS QUE LLEVA VENCIDA
  diasParaVencer: number;
}
