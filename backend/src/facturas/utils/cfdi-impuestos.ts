//CALCULO DE CONCEPTOS E IMPUESTOS PARA EL CFDI 4.0 (SOLO MXN). LOS MONTOS SIEMPRE SE CALCULAN EN EL BACKEND

export const TASAS_IVA = ['0.16', '0.08', '0', 'EXENTO'] as const;
export type TasaIva = (typeof TASAS_IVA)[number];

//RETENCIONES PERMITIDAS: IVA 4% (FLETES), 2/3 DEL IVA (SERVICIOS PROFESIONALES / ARRENDAMIENTO) Y 16%;
//ISR 1.25% (RESICO) Y 10% (HONORARIOS / ARRENDAMIENTO)
export const TASAS_RETENCION_IVA = [0, 0.04, 0.106667, 0.16] as const;
export const TASAS_RETENCION_ISR = [0, 0.0125, 0.1] as const;

const IMPUESTO_ISR = '001';
const IMPUESTO_IVA = '002';

export const redondear = (valor: number, decimales = 2) => {
  const factor = 10 ** decimales;
  //|| 0 EVITA QUE SALGA -0
  return Math.round((valor + Number.EPSILON) * factor) / factor || 0;
};

export interface LineaConcepto {
  idClaveProducto: number;
  claveProdServ: string;
  claveUnidad: string;
  unidad: string;
  descripcion: string;
  cantidad: number;
  valorUnitario: number;
  tasaIva: TasaIva;
  tasaRetIva: number;
  tasaRetIsr: number;
}

export interface ConceptoCalculado extends LineaConcepto {
  importe: number;
  iva: number;
  retIva: number;
  retIsr: number;
}

export interface TotalesCfdi {
  subtotal: number;
  iva: number;
  retIva: number;
  retIsr: number;
  total: number;
}

//CADA RENGLON SE REDONDEA POR SEPARADO Y LUEGO SE SUMA (ASI LO VALIDA EL SAT; CALCULAR SOBRE EL TOTAL DA DIFERENCIAS DE CENTAVOS)
export const calcularConceptos = (
  lineas: LineaConcepto[],
): { conceptos: ConceptoCalculado[]; totales: TotalesCfdi } => {
  const conceptos = lineas.map((linea): ConceptoCalculado => {
    const importe = redondear(linea.cantidad * linea.valorUnitario);
    return {
      ...linea,
      importe,
      iva:
        linea.tasaIva === 'EXENTO'
          ? 0
          : redondear(importe * Number(linea.tasaIva)),
      retIva: redondear(importe * linea.tasaRetIva),
      retIsr: redondear(importe * linea.tasaRetIsr),
    };
  });

  const sumar = (campo: 'importe' | 'iva' | 'retIva' | 'retIsr') =>
    redondear(
      conceptos.reduce((total, concepto) => total + concepto[campo], 0),
    );

  const subtotal = sumar('importe');
  const iva = sumar('iva');
  const retIva = sumar('retIva');
  const retIsr = sumar('retIsr');

  return {
    conceptos,
    totales: {
      subtotal,
      iva,
      retIva,
      retIsr,
      total: redondear(subtotal + iva - retIva - retIsr),
    },
  };
};

//NODO DE CONCEPTO QUE ESPERA SICOFI (MISMA ESTRUCTURA QUE YA SE USABA PARA SEGUROS, MAS LAS RETENCIONES)
export const conceptoSicofi = (concepto: ConceptoCalculado) => {
  const retenciones = [
    concepto.tasaRetIva > 0 && {
      Base: concepto.importe,
      Impuesto: IMPUESTO_IVA,
      TipoFactor: 'Tasa',
      TasaOCuota: concepto.tasaRetIva,
      Importe: concepto.retIva,
    },
    concepto.tasaRetIsr > 0 && {
      Base: concepto.importe,
      Impuesto: IMPUESTO_ISR,
      TipoFactor: 'Tasa',
      TasaOCuota: concepto.tasaRetIsr,
      Importe: concepto.retIsr,
    },
  ].filter(Boolean);

  return {
    ClaveProdServ: concepto.claveProdServ,
    Cantidad: String(concepto.cantidad),
    ClaveUnidad: concepto.claveUnidad,
    Unidad: concepto.unidad,
    Descripcion: concepto.descripcion,
    ValorUnitario: concepto.valorUnitario,
    Importe: concepto.importe,
    Descuento: '0.00',
    ObjetoImp: '02',
    Traslados: [
      concepto.tasaIva === 'EXENTO'
        ? {
            Base: concepto.importe,
            Impuesto: IMPUESTO_IVA,
            TipoFactor: 'Exento',
          }
        : {
            Base: concepto.importe,
            Impuesto: IMPUESTO_IVA,
            TipoFactor: 'Tasa',
            TasaOCuota: Number(concepto.tasaIva),
            Importe: concepto.iva,
          },
    ],
    ...(retenciones.length ? { Retenciones: retenciones } : {}),
  };
};

//DESGLOSE DE IMPUESTOS DE UNA FACTURA COMPLETA, AGRUPADO POR TASA. SE USA PARA REPARTIR CADA ABONO EN EL COMPLEMENTO DE PAGO
export interface DesgloseImpuestos {
  traslados: { tasa: TasaIva; base: number; importe: number }[];
  retenciones: {
    impuesto: string;
    tasa: number;
    base: number;
    importe: number;
  }[];
}

export const desgloseDeConceptos = (
  conceptos: {
    importe: number;
    tasaIva: string;
    iva: number;
    tasaRetIva: number;
    retIva: number;
    tasaRetIsr: number;
    retIsr: number;
  }[],
): DesgloseImpuestos => {
  const traslados = new Map<
    TasaIva,
    { tasa: TasaIva; base: number; importe: number }
  >();
  const retenciones = new Map<
    string,
    { impuesto: string; tasa: number; base: number; importe: number }
  >();

  const acumularRetencion = (
    impuesto: string,
    tasa: number,
    base: number,
    importe: number,
  ) => {
    if (tasa <= 0) return;
    const clave = `${impuesto}-${tasa}`;
    const actual = retenciones.get(clave) ?? {
      impuesto,
      tasa,
      base: 0,
      importe: 0,
    };
    retenciones.set(clave, {
      ...actual,
      base: actual.base + base,
      importe: actual.importe + importe,
    });
  };

  conceptos.forEach((concepto) => {
    const tasa = concepto.tasaIva as TasaIva;
    const actual = traslados.get(tasa) ?? { tasa, base: 0, importe: 0 };
    traslados.set(tasa, {
      tasa,
      base: actual.base + concepto.importe,
      importe: actual.importe + concepto.iva,
    });
    acumularRetencion(
      IMPUESTO_IVA,
      Number(concepto.tasaRetIva),
      concepto.importe,
      concepto.retIva,
    );
    acumularRetencion(
      IMPUESTO_ISR,
      Number(concepto.tasaRetIsr),
      concepto.importe,
      concepto.retIsr,
    );
  });

  return {
    traslados: [...traslados.values()],
    retenciones: [...retenciones.values()],
  };
};

//FACTURAS DE SEGUROS (SIN RENGLONES): TODO EL SUBTOTAL CON LA TASA DE IVA DE LA EMPRESA
export const desgloseSeguros = (
  subtotal: number,
  iva: number,
  cuotaIvaEmpresa: number,
): DesgloseImpuestos => ({
  traslados: [
    {
      tasa: String(cuotaIvaEmpresa / 100) as TasaIva,
      base: subtotal,
      importe: iva,
    },
  ],
  retenciones: [],
});

export interface AbonoFactura {
  uuid: string;
  serie: string;
  folio: string;
  numParcialidad: number;
  saldoAnterior: number;
  abono: number;
  //TOTAL DE LA FACTURA (NETO DE RETENCIONES): EL ABONO SE REPARTE EN PROPORCION A ESTE
  totalFactura: number;
  desglose: DesgloseImpuestos;
}

const CAMPOS_TOTALES_TRASLADO: Record<string, [string, string | null]> = {
  '0.16': ['TotalTrasladosBaseIVA16', 'TotalTrasladosImpuestoIVA16'],
  '0.08': ['TotalTrasladosBaseIVA8', 'TotalTrasladosImpuestoIVA8'],
  '0': ['TotalTrasladosBaseIVA0', 'TotalTrasladosImpuestoIVA0'],
  EXENTO: ['TotalTrasladosBaseIVAExento', null],
};

/**
 * ARMA LOS DOCUMENTOS RELACIONADOS, IMPUESTOS Y TOTALES DEL COMPLEMENTO DE PAGO.
 * - UNA SOLA TASA Y SIN RETENCIONES (TODAS LAS DE SEGUROS): BASE = abono / (1 + tasa), IGUAL QUE ANTES.
 * - VARIAS TASAS O CON RETENCIONES: CADA BASE SE REPARTE EN PROPORCION AL TOTAL (abono / totalFactura).
 * EN AMBOS CASOS EL IMPORTE = BASE x TASA, QUE ES LA RELACION QUE VALIDA EL SAT EN CADA DOCUMENTO.
 * NIVEL DOCUMENTO: 6 DECIMALES; TOTALES: 2 DECIMALES.
 */
export const armarPago = (abonos: AbonoFactura[]) => {
  const trasladosP = new Map<
    string,
    { tasa: TasaIva; base: number; importe: number }
  >();
  const retencionesP = new Map<string, number>();
  let montoTotal = 0;

  const doctosRelacionados = abonos.map((abono) => {
    const proporcion =
      abono.totalFactura > 0 ? abono.abono / abono.totalFactura : 0;
    const [unicoTraslado] = abono.desglose.traslados;
    const tasaUnica =
      abono.desglose.traslados.length === 1 &&
      abono.desglose.retenciones.length === 0 &&
      unicoTraslado.tasa !== 'EXENTO'
        ? Number(unicoTraslado.tasa)
        : null;

    const trasladosDR = abono.desglose.traslados.map((traslado) => {
      const base = redondear(
        tasaUnica !== null
          ? abono.abono / (1 + tasaUnica)
          : traslado.base * proporcion,
        6,
      );
      const importe =
        traslado.tasa === 'EXENTO'
          ? 0
          : redondear(base * Number(traslado.tasa), 6);

      const acumulado = trasladosP.get(traslado.tasa) ?? {
        tasa: traslado.tasa,
        base: 0,
        importe: 0,
      };
      trasladosP.set(traslado.tasa, {
        tasa: traslado.tasa,
        base: acumulado.base + base,
        importe: acumulado.importe + importe,
      });

      return traslado.tasa === 'EXENTO'
        ? { BaseDR: base, ImpuestoDR: IMPUESTO_IVA, TipoFactorDR: 'Exento' }
        : {
            BaseDR: base,
            ImpuestoDR: IMPUESTO_IVA,
            TipoFactorDR: 'Tasa',
            TasaOCuotaDR: Number(traslado.tasa),
            ImporteDR: importe,
          };
    });

    const retencionesDR = abono.desglose.retenciones.map((retencion) => {
      const base = redondear(retencion.base * proporcion, 6);
      const importe = redondear(base * retencion.tasa, 6);
      retencionesP.set(
        retencion.impuesto,
        (retencionesP.get(retencion.impuesto) ?? 0) + importe,
      );
      return {
        BaseDR: base,
        ImpuestoDR: retencion.impuesto,
        TipoFactorDR: 'Tasa',
        TasaOCuotaDR: retencion.tasa,
        ImporteDR: importe,
      };
    });

    montoTotal += abono.abono;

    return {
      IdDocumento: abono.uuid,
      Serie: abono.serie,
      Folio: abono.folio,
      MonedaDR: 'MXN',
      EquivalenciaDR: 1,
      NumParcialidad: abono.numParcialidad,
      ImpSaldoAnt: redondear(abono.saldoAnterior),
      ImpPagado: redondear(abono.abono),
      ImpSaldoInsoluto: redondear(abono.saldoAnterior - abono.abono),
      ObjetoImpDR: '02',
      TotalTraslados: redondear(
        trasladosDR.reduce(
          (total, traslado) =>
            total + (('ImporteDR' in traslado ? traslado.ImporteDR : 0) ?? 0),
          0,
        ),
        6,
      ),
      TotalRetenidos: redondear(
        retencionesDR.reduce(
          (total, retencion) => total + retencion.ImporteDR,
          0,
        ),
        6,
      ),
      ImpuestosDR: {
        TrasladosDR40: trasladosDR,
        ...(retencionesDR.length ? { RetencionesDR40: retencionesDR } : {}),
      },
    };
  });

  const totales: Record<string, number> = {
    TotalRetencionesIVA: redondear(retencionesP.get(IMPUESTO_IVA) ?? 0),
    TotalRetencionesISR: redondear(retencionesP.get(IMPUESTO_ISR) ?? 0),
    TotalRetencionesIEPS: 0,
    TotalTrasladosBaseIVA16: 0,
    TotalTrasladosImpuestoIVA16: 0,
    TotalTrasladosBaseIVA8: 0,
    TotalTrasladosImpuestoIVA8: 0,
    TotalTrasladosBaseIVA0: 0,
    TotalTrasladosImpuestoIVA0: 0,
    TotalTrasladosBaseIVAExento: 0,
    MontoTotalPagos: redondear(montoTotal),
  };

  trasladosP.forEach((traslado) => {
    const [campoBase, campoImpuesto] =
      CAMPOS_TOTALES_TRASLADO[traslado.tasa] ?? CAMPOS_TOTALES_TRASLADO['0.16'];
    totales[campoBase] = redondear(traslado.base);
    if (campoImpuesto) totales[campoImpuesto] = redondear(traslado.importe);
  });

  const trasladosNivelPago = [...trasladosP.values()].map((traslado) =>
    traslado.tasa === 'EXENTO'
      ? {
          BaseP: redondear(traslado.base, 6),
          ImpuestoP: IMPUESTO_IVA,
          TipoFactorP: 'Exento',
        }
      : {
          BaseP: redondear(traslado.base, 6),
          ImpuestoP: IMPUESTO_IVA,
          TipoFactorP: 'Tasa',
          TasaOCuotaP: Number(traslado.tasa),
          ImporteP: redondear(traslado.importe, 6),
        },
  );

  const retencionesNivelPago = [...retencionesP.entries()].map(
    ([impuesto, importe]) => ({
      ImpuestoP: impuesto,
      ImporteP: redondear(importe, 6),
    }),
  );

  const baseTotal = [...trasladosP.values()].reduce(
    (total, traslado) => total + traslado.base,
    0,
  );
  const ivaTotal = [...trasladosP.values()].reduce(
    (total, traslado) => total + traslado.importe,
    0,
  );

  return {
    doctosRelacionados,
    trasladosP: trasladosNivelPago,
    retencionesP: retencionesNivelPago.length ? retencionesNivelPago : null,
    totales,
    montoTotal: redondear(montoTotal),
    baseTotal: redondear(baseTotal),
    ivaTotal: redondear(ivaTotal),
  };
};
