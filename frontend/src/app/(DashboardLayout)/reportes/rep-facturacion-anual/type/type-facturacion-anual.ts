//FACTURADO EN UN MES (subtotal = SIN IVA, total = CON IVA)
export interface tipoDataFacturacionMes {
  mes: number;
  nombre: string;
  cantidad: number;
  subtotal: number;
  total: number;
}

export interface tipoDataFacturacionAnual {
  anio: number;
  //EN EL AÑO ACTUAL SOLO LLEGA HASTA EL MES EN CURSO
  meses: tipoDataFacturacionMes[];
  //AÑOS CON FACTURAS (PARA EL FILTRO)
  anios: number[];
}
