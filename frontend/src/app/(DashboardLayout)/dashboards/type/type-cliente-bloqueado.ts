export interface tipoDataClienteBloqueadoDashboard {
  idCliente: number;
  nombre: string;
  facturasPendientes: number;
  //SALDO PENDIENTE DE LAS FACTURAS (INCLUYE IVA)
  montoAdeudado: number;
};
