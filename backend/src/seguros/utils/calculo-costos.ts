//CALCULO DE LO QUE SE COBRA AL CLIENTE. EL SERVIDOR ES QUIEN DETERMINA LOS IMPORTES; LA PANTALLA USA LA MISMA FORMULA
//SOLO PARA MOSTRARLOS. NO SE REDONDEA AQUI: LA BASE DE DATOS GUARDA 2 DECIMALES

export interface CostosCalculados {
  //SOLO EN CARGA: LA CUOTA SE SACA CON LA PRIMA, SIN EL MONITOREO
  cuotaAsignadaClienteSeg?: number;
  isCuotaMinimaSeg: boolean;
  subtotalClienteSeg: number;
  ivaTotalClienteSeg: number;
  totalClienteSeg: number;
}

export interface EntradaCarga {
  costoMercanciaMxn: number;
  cuota: number;
  //PRIMA NETA CAPTURADA POR EL PERSONAL; SI ES MAYOR A 0 SE USA EN LUGAR DE LA CUOTA
  primaNeta: number;
  costoMinimo: number;
  costoMonitoreo: number;
  porcentajeIva: number;
}

export interface EntradaContenedor {
  costoContenedor: number;
  idMoneda: number;
  tipoCambio: number;
  porcentajeIva: number;
}

const MONEDA_MXN = 1;

//COSTO MINIMO DEL SEGURO DE CARGA: DISTRIBUIDOR ASIGNADO AL CLIENTE -> CLIENTE -> EMPRESA
export const obtenerCostoMinimoCarga = (
  distribuidor: unknown,
  cliente: unknown,
  empresa: unknown,
): number => {
  if (Number(distribuidor ?? 0) > 0) return Number(distribuidor);
  if (Number(cliente ?? 0) > 0) return Number(cliente);
  return Number(empresa ?? 0);
};

const agregarIva = (subtotal: number, porcentajeIva: number) => {
  const iva = subtotal * (porcentajeIva / 100);
  return {
    subtotalClienteSeg: subtotal,
    ivaTotalClienteSeg: iva,
    totalClienteSeg: iva + subtotal,
  };
};

export const calcularCostosCarga = (
  entrada: EntradaCarga,
): CostosCalculados => {
  const {
    costoMercanciaMxn,
    cuota,
    primaNeta,
    costoMinimo,
    costoMonitoreo,
    porcentajeIva,
  } = entrada;

  const primaCobrada =
    primaNeta > 0 ? primaNeta : costoMercanciaMxn * (cuota / 100);

  //SE COBRA CUOTA MINIMA CUANDO LA PRIMA NO SUPERA EL COSTO MINIMO
  const isCuotaMinimaSeg = primaCobrada <= costoMinimo;
  const primaCliente = isCuotaMinimaSeg ? costoMinimo : primaCobrada;

  return {
    cuotaAsignadaClienteSeg: Number(
      ((primaCliente / costoMercanciaMxn) * 100).toFixed(2),
    ),
    isCuotaMinimaSeg,
    ...agregarIva(primaCliente + costoMonitoreo, porcentajeIva),
  };
};

export const calcularCostosContenedor = (
  entrada: EntradaContenedor,
): CostosCalculados => {
  const { costoContenedor, idMoneda, tipoCambio, porcentajeIva } = entrada;
  const subtotal =
    idMoneda === MONEDA_MXN ? costoContenedor : costoContenedor * tipoCambio;

  return { isCuotaMinimaSeg: false, ...agregarIva(subtotal, porcentajeIva) };
};
