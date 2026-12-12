import * as fs from 'fs';
import * as path from 'path';
import {
  getTerminosCondiciones,
  TYC_AIG,
  TYC_AXA,
  TYC_CHUBB,
  TYC_HDI,
} from './terminos-condiciones';

const TIPO_CAMBIO = 18.1234;
const MEXICO = 92;

//LOS DECIMALES VAN COMO TEXTO PORQUE ASI LOS REGRESA MYSQL
const carga = (
  tipo: number,
  comodity: number,
  usd: number,
  pais: number | null = MEXICO,
): any => ({
  idTipoSolicitudSeg: tipo,
  idComoditySeg: comodity,
  costoMercanciaMxnSeg: (usd * TIPO_CAMBIO).toFixed(2),
  tipoCambioMxnSeg: TIPO_CAMBIO.toFixed(6),
  idPaisB: pais,
});

describe('getTerminosCondiciones', () => {
  it('contenedor usa HDI aunque no tenga comodity ni costo', () => {
    expect(
      getTerminosCondiciones({
        idTipoSolicitudSeg: 18018,
        idComoditySeg: null,
        costoMercanciaMxnSeg: null,
        tipoCambioMxnSeg: null,
      }),
    ).toBe(TYC_HDI);
  });

  it.each([
    ['plantas vivas estandar', 17980, 1653, 27000, MEXICO, TYC_CHUBB],
    ['general 0% en el limite', 18013, 1610, 200000, MEXICO, TYC_AIG],
    ['general 0% arriba del limite', 18013, 1610, 200001, MEXICO, TYC_AXA],
    ['general 0% en 1,000,000', 18013, 1610, 1000000, MEXICO, TYC_AXA],
    ['beneficiario extranjero 0%', 18013, 1610, 1000, 1, TYC_AXA],
    ['beneficiario extranjero estandar', 17980, 1567, 1000, 1, TYC_AXA],
    ['harina de pescado en el limite', 18013, 1603, 250000, MEXICO, TYC_AIG],
    ['harina de pescado arriba', 18013, 1603, 250001, MEXICO, TYC_AXA],
    ['mariscos en el limite', 18013, 1626, 500000, MEXICO, TYC_AIG],
    ['mariscos arriba', 18013, 1626, 500001, MEXICO, TYC_AXA],
    ['cobre estandar', 17980, 1567, 30000, MEXICO, TYC_AIG],
    [
      'abarrotes estandar arriba de 200,000',
      17980,
      1525,
      300000,
      MEXICO,
      TYC_AIG,
    ],
    ['abarrotes 0% arriba de 200,000', 18013, 1525, 300000, MEXICO, TYC_AXA],
    ['general estandar hasta 200,000', 17980, 1610, 100000, MEXICO, TYC_AIG],
    [
      'general estandar arriba de 200,000',
      17980,
      1610,
      300000,
      MEXICO,
      TYC_AXA,
    ],
  ])('%s', (_caso, tipo, comodity, usd, pais, esperado) => {
    expect(getTerminosCondiciones(carga(tipo, comodity, usd, pais))).toBe(
      esperado,
    );
  });

  it('falla si no hay tipo de cambio o el tipo de solicitud no existe', () => {
    expect(() =>
      getTerminosCondiciones({
        ...carga(18013, 1610, 1000),
        tipoCambioMxnSeg: null,
      }),
    ).toThrow();
    expect(() => getTerminosCondiciones(carga(1, 1610, 1000))).toThrow();
  });

  it('los archivos existen en public/files', () => {
    for (const { archivo } of [TYC_HDI, TYC_CHUBB, TYC_AXA, TYC_AIG]) {
      expect(
        fs.existsSync(path.join(process.cwd(), 'public', 'files', archivo)),
      ).toBe(true);
    }
  });
});
