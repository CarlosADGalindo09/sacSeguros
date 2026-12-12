import {
  calcularCostosCarga,
  calcularCostosContenedor,
  obtenerCostoMinimoCarga,
} from './calculo-costos';

//COPIA DE LA FORMULA QUE TENIA LA PANTALLA (form-certificado-mercancia-safe.tsx) ANTES DE PASAR EL CALCULO AL SERVIDOR
const formulaPantallaCarga = (
  costoMercancia: number,
  cuota: number,
  primaNetaForm: string,
  minimo: number,
  monitoreo: number,
  iva: number,
) => {
  const primaNetaCobrada =
    Number(primaNetaForm) > 0
      ? Number(primaNetaForm)
      : Number(costoMercancia) * (Number(cuota) / 100);
  const esCuotaMinima = primaNetaCobrada <= minimo;
  const primaNetaCliente = esCuotaMinima ? minimo : primaNetaCobrada;
  const subtotal = primaNetaCliente + monitoreo;
  const ivaTotal = subtotal * (Number(iva) / 100);
  return {
    cuotaAsignadaClienteSeg: Number(
      ((primaNetaCliente / Number(costoMercancia)) * 100).toFixed(2),
    ),
    isCuotaMinimaSeg: esCuotaMinima,
    subtotalClienteSeg: subtotal,
    ivaTotalClienteSeg: ivaTotal,
    totalClienteSeg: ivaTotal + subtotal,
  };
};

describe('calcularCostosCarga', () => {
  const base = {
    costoMercanciaMxn: 1_000_000,
    cuota: 0.1,
    primaNeta: 0,
    costoMinimo: 450,
    costoMonitoreo: 0,
    porcentajeIva: 16,
  };

  it('cobra la cuota sobre el costo de la mercancía', () => {
    expect(calcularCostosCarga(base)).toEqual({
      cuotaAsignadaClienteSeg: 0.1,
      isCuotaMinimaSeg: false,
      subtotalClienteSeg: 1000,
      ivaTotalClienteSeg: 160,
      totalClienteSeg: 1160,
    });
  });

  it('cobra el costo mínimo cuando la prima no lo supera, también si es igual', () => {
    expect(
      calcularCostosCarga({ ...base, costoMercanciaMxn: 100_000 }),
    ).toMatchObject({
      isCuotaMinimaSeg: true,
      subtotalClienteSeg: 450,
      cuotaAsignadaClienteSeg: 0.45,
    });
    expect(calcularCostosCarga({ ...base, costoMinimo: 1000 })).toMatchObject({
      isCuotaMinimaSeg: true,
      subtotalClienteSeg: 1000,
    });
  });

  it('la prima neta capturada tiene prioridad sobre la cuota', () => {
    expect(calcularCostosCarga({ ...base, primaNeta: 2500 })).toMatchObject({
      subtotalClienteSeg: 2500,
      cuotaAsignadaClienteSeg: 0.25,
    });
  });

  it('suma el monitoreo al subtotal sin alterar la cuota', () => {
    expect(calcularCostosCarga({ ...base, costoMonitoreo: 300 })).toMatchObject(
      { subtotalClienteSeg: 1300, cuotaAsignadaClienteSeg: 0.1 },
    );
  });

  it('da exactamente los mismos importes que la pantalla en 5,000 combinaciones', () => {
    for (let i = 1; i <= 5000; i++) {
      const costo = Number((((i * 7919.37) % 9_500_000) + 1).toFixed(2));
      const cuota = Number(((i % 97) / 100 + 0.01).toFixed(4));
      const prima = i % 5 === 0 ? ((i * 13.77) % 8000).toFixed(2) : '';
      const minimo = [0, 450, 612.5, 1200][i % 4];
      const monitoreo = i % 3 === 0 ? 300.55 : 0;
      const iva = i % 11 === 0 ? 8 : 16;
      expect(
        calcularCostosCarga({
          costoMercanciaMxn: costo,
          cuota,
          primaNeta: Number(prima),
          costoMinimo: minimo,
          costoMonitoreo: monitoreo,
          porcentajeIva: iva,
        }),
      ).toEqual(
        formulaPantallaCarga(costo, cuota, prima, minimo, monitoreo, iva),
      );
    }
  });
});

describe('calcularCostosContenedor', () => {
  it('en pesos usa el costo capturado', () => {
    expect(
      calcularCostosContenedor({
        costoContenedor: 500,
        idMoneda: 1,
        tipoCambio: 18.5,
        porcentajeIva: 16,
      }),
    ).toEqual({
      isCuotaMinimaSeg: false,
      subtotalClienteSeg: 500,
      ivaTotalClienteSeg: 80,
      totalClienteSeg: 580,
    });
  });

  it('en otra moneda lo convierte con el tipo de cambio del seguro', () => {
    expect(
      calcularCostosContenedor({
        costoContenedor: 100,
        idMoneda: 2,
        tipoCambio: 18.5,
        porcentajeIva: 16,
      }).subtotalClienteSeg,
    ).toBe(1850);
  });
});

describe('obtenerCostoMinimoCarga', () => {
  it.each([
    [700, 600, 450, 700],
    [0, 600, 450, 600],
    [null, 0, 450, 450],
    ['700.50', '600.00', 450, 700.5],
    [null, null, null, 0],
  ])(
    'distribuidor %s, cliente %s, empresa %s -> %s',
    (distribuidor, cliente, empresa, esperado) => {
      expect(obtenerCostoMinimoCarga(distribuidor, cliente, empresa)).toBe(
        esperado,
      );
    },
  );
});
