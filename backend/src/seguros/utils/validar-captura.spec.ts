import {
  validarCapturaCarga,
  validarCapturaContenedor,
  validarNumeroContenedor,
} from './validar-captura';

//VAL-01: LAS REGLAS DEL SERVIDOR SON LAS DE LA PANTALLA
describe('Reglas de captura de un seguro', () => {
  const ANIO = 2026;

  const carga = (cambios: Record<string, unknown> = {}) => ({
    idTipoSolicitudSeg: 17980,
    fechaCoberturaSeg: '2026-12-20',
    fechaLlegadaSeg: '2026-12-22',
    idTipoContenedorUnoSeg: -1,
    isRemolqueFullSeg: false,
    modeloSeg: '2020',
    idTransporteSeg: 2,
    idEmbarqueSeg: 1,
    isGpsSeg: true,
    idTrasladoSeg: 1,
    idPaisOrigenSeg: 1,
    idPaisOrigenCoberturaSeg: 1,
    idPaisDestinoCoberturaSeg: 1,
    idEstadoOrigenCoberturaSeg: 1,
    idEstadoDestinoCoberturaSeg: 1,
    municipioOrigenCoberturaSeg: 'A',
    municipioDestinoCoberturaSeg: 'B',
    isRedondoSeg: false,
    idUbicacionBienesSeg: 1,
    mercanciaSeg: 'M',
    idComoditySeg: 1,
    idEmpaqueSeg: 1,
    idMonedaSeg: 1,
    costoMercanciaSeg: 1000,
    incrementalSeg: null,
    isContenedorAseguradoSeg: false,
    idCarreteraSeg: -1,
    idClienteSeg: 1,
    idDomicilioClienteSeg: 1,
    ...cambios,
  });

  const contenedor = (cambios: Record<string, unknown> = {}) => ({
    idTipoSolicitudSeg: 18018,
    numGuiaSeg: 'G1',
    idTipoContenedorUnoSeg: 1,
    numContenedorUnoSeg: 'CSQU3054383',
    idTamanoContenedorUnoSeg: 1,
    idSumaAseguradaContenedorUnoSeg: 1,
    fechaCoberturaSeg: '2026-12-20',
    fechaLlegadaSeg: '2026-12-22',
    idCarreteraSeg: 1,
    rutaViajeSeg: 'RUTA',
    idTransporteSeg: 2,
    idPaisOrigenCoberturaSeg: 1,
    idPaisDestinoCoberturaSeg: 1,
    idEstadoOrigenCoberturaSeg: 1,
    idEstadoDestinoCoberturaSeg: 1,
    municipioOrigenCoberturaSeg: 'A',
    municipioDestinoCoberturaSeg: 'B',
    isRedondoSeg: false,
    idUbicacionBienesSeg: 1,
    idClienteSeg: 1,
    idDomicilioClienteSeg: 1,
    ...cambios,
  });

  it('dígito verificador ISO 6346', () => {
    expect(validarNumeroContenedor('CSQU3054383')).toBe(true);
    expect(validarNumeroContenedor(' csqu3054383 ')).toBe(true);
    expect(validarNumeroContenedor('CSQU3054384')).toBe(false);
    expect(validarNumeroContenedor('CSQ3054383')).toBe(false);
    expect(validarNumeroContenedor(null)).toBe(false);
  });

  it('una carga completa no tiene errores', () => {
    expect(validarCapturaCarga(carga(), ANIO)).toEqual([]);
  });

  it('carga sin origen, destino ni mercancía', () => {
    const errores = validarCapturaCarga(
      carga({
        idEstadoOrigenCoberturaSeg: -1,
        municipioDestinoCoberturaSeg: '  ',
        mercanciaSeg: '',
      }),
      ANIO,
    );
    expect(errores).toEqual(
      expect.arrayContaining([
        'El estado de origen es obligatorio',
        'El municipio de destino es obligatorio',
        'La mercancía es obligatoria',
      ]),
    );
  });

  it('carga: GPS, valor mínimo, modelo futuro e incrementable', () => {
    expect(validarCapturaCarga(carga({ isGpsSeg: false }), ANIO)).toEqual([
      'El GPS es obligatorio',
    ]);
    expect(
      validarCapturaCarga(carga({ costoMercanciaSeg: 0.5 }), ANIO),
    ).toEqual(['El valor de la mercancía no puede ser menor a 1']);
    expect(validarCapturaCarga(carga({ modeloSeg: '2027' }), ANIO)).toEqual([
      'El modelo del vehículo es incorrecto',
    ]);
    expect(validarCapturaCarga(carga({ incrementalSeg: 0 }), ANIO)).toEqual([
      'El incrementable debe ser mayor a 0',
    ]);
    expect(
      validarCapturaCarga(carga({ incrementalSeg: 0.35, modeloSeg: '' }), ANIO),
    ).toEqual([]);
  });

  it('carga: marítimo exige buque, viaje y puertos; viaje redondo exige su destino', () => {
    expect(validarCapturaCarga(carga({ idTransporteSeg: 1 }), ANIO)).toEqual([
      'El buque es obligatorio para transporte marítimo',
      'El número de viaje es obligatorio para transporte marítimo',
      'El puerto de carga es obligatorio',
      'El puerto de descarga es obligatorio',
    ]);
    expect(
      validarCapturaCarga(
        carga({
          idTransporteSeg: 1,
          idBuqueSeg: 3,
          numViajeBuqueSeg: 'V1',
          idPuertoCargaSeg: 1,
          idPuertoDescargaSeg: 2,
        }),
        ANIO,
      ),
    ).toEqual([]);
    expect(
      validarCapturaCarga(carga({ isRedondoSeg: true }), ANIO),
    ).toHaveLength(3);
  });

  it('carga con contenedor: número válido, tamaño y suma; el segundo solo con remolque full', () => {
    const conContenedor = {
      idTipoContenedorUnoSeg: 1,
      numContenedorUnoSeg: 'CSQU3054383',
      idTamanoContenedorUnoSeg: 1,
      idSumaAseguradaContenedorUnoSeg: 1,
    };
    expect(validarCapturaCarga(carga(conContenedor), ANIO)).toEqual([]);
    expect(
      validarCapturaCarga(
        carga({ ...conContenedor, numContenedorUnoSeg: 'CSQU3054384' }),
        ANIO,
      ),
    ).toEqual(['El número del contenedor uno es incorrecto']);
    expect(
      validarCapturaCarga(
        carga({ ...conContenedor, isRemolqueFullSeg: true }),
        ANIO,
      ),
    ).toHaveLength(3);
    expect(
      validarCapturaCarga(carga({ isContenedorAseguradoSeg: true }), ANIO),
    ).toEqual(['La carretera es obligatoria']);
  });

  it('contenedor: el alta revisa el dígito y no acepta cero; la edición solo exige que estén capturados', () => {
    expect(validarCapturaContenedor(contenedor(), true)).toEqual([]);
    expect(
      validarCapturaContenedor(
        contenedor({ numContenedorUnoSeg: 'CSQU3054384' }),
        true,
      ),
    ).toEqual(['El número de contenedor CSQU3054384 es incorrecto']);
    expect(
      validarCapturaContenedor(
        contenedor({ numContenedorUnoSeg: 'CSQU3054384' }),
        false,
      ),
    ).toEqual([]);
    expect(
      validarCapturaContenedor(
        contenedor({ idTamanoContenedorUnoSeg: 0 }),
        true,
      ),
    ).toEqual(['El tamaño del contenedor es obligatorio']);
    expect(
      validarCapturaContenedor(
        contenedor({ idTamanoContenedorUnoSeg: 0 }),
        false,
      ),
    ).toEqual([]);
    expect(
      validarCapturaContenedor(
        contenedor({ rutaViajeSeg: '', idCarreteraSeg: -1 }),
        true,
      ),
    ).toEqual([
      'La carretera es obligatoria',
      'La ruta del viaje es obligatoria',
    ]);
  });
});
