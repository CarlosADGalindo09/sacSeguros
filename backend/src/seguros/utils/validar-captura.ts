//VAL-01: REGLAS DE CAPTURA DE UN SEGURO EN EL SERVIDOR. SON LAS MISMAS QUE YA APLICAN LAS PANTALLAS
//(form-seguro-mercancia-safe.tsx Y form-seguro-contenedor-safe.tsx, handleSubmit): LA PANTALLA LAS CONSERVA PARA
//RESPONDER AL MOMENTO Y EL SERVIDOR LAS REPITE PARA QUE OTRO CLIENTE DEL API NO GUARDE SEGUROS INCOMPLETOS.
//NO SE AGREGAN REGLAS NUEVAS: SI UNA PANTALLA ACEPTA UN DATO, AQUI TAMBIEN SE ACEPTA.

export const TIPO_SOLICITUD_CONTENEDOR = 18018;

type Captura = Record<string, any>;

//VACIO: NULL, UNDEFINED O TEXTO EN BLANCO
const falta = (valor: unknown) =>
  valor === null || valor === undefined || String(valor).trim() === '';
//LISTA SIN ELEGIR, COMO "== -1" EN LA PANTALLA
const sinElegir = (valor: unknown) => falta(valor) || Number(valor) === -1;
//LISTA SIN ELEGIR, COMO "!valor || valor === -1" EN LA PANTALLA
const sinElegirOCero = (valor: unknown) =>
  sinElegir(valor) || Number(valor) === 0;
const activo = (valor: unknown) =>
  valor === true || valor === 1 || valor === '1' || valor === 'true';

//DIGITO VERIFICADOR ISO 6346, IGUAL QUE validarNumeroContenedor DE LA PANTALLA
export const validarNumeroContenedor = (numero: unknown): boolean => {
  const texto = String(numero ?? '')
    .trim()
    .toUpperCase();
  if (!/^[A-Z]{4}\d{7}$/.test(texto)) return false;

  const valoresLetras: Record<string, number> = {
    A: 10,
    B: 12,
    C: 13,
    D: 14,
    E: 15,
    F: 16,
    G: 17,
    H: 18,
    I: 19,
    J: 20,
    K: 21,
    L: 23,
    M: 24,
    N: 25,
    O: 26,
    P: 27,
    Q: 28,
    R: 29,
    S: 30,
    T: 31,
    U: 32,
    V: 34,
    W: 35,
    X: 36,
    Y: 37,
    Z: 38,
  };

  let suma = 0;
  for (let i = 0; i < 10; i++) {
    const valor = i < 4 ? valoresLetras[texto[i]] : Number(texto[i]);
    suma += valor * 2 ** i;
  }

  const resto = suma % 11;
  return (resto === 10 ? 0 : resto) === Number(texto[10]);
};

//ORIGEN, DESTINO, VIAJE REDONDO, TRANSPORTE, PUERTOS, CLIENTE Y DOMICILIO: COMUNES A CARGA Y CONTENEDOR
const reglasComunes = (s: Captura, errores: string[]) => {
  if (falta(s.fechaCoberturaSeg))
    errores.push('La fecha de cobertura es obligatoria');
  if (falta(s.fechaLlegadaSeg))
    errores.push('La fecha de llegada es obligatoria');

  if (sinElegir(s.idTransporteSeg))
    errores.push('El transporte es obligatorio');
  if (Number(s.idTransporteSeg) === 1) {
    if (sinElegirOCero(s.idBuqueSeg))
      errores.push('El buque es obligatorio para transporte marítimo');
    if (falta(s.numViajeBuqueSeg))
      errores.push(
        'El número de viaje es obligatorio para transporte marítimo',
      );
  }

  if (sinElegirOCero(s.idPaisOrigenCoberturaSeg))
    errores.push('El país de origen de la cobertura es obligatorio');
  if (sinElegirOCero(s.idPaisDestinoCoberturaSeg))
    errores.push('El país de destino de la cobertura es obligatorio');
  if (sinElegirOCero(s.idEstadoOrigenCoberturaSeg))
    errores.push('El estado de origen es obligatorio');
  if (sinElegirOCero(s.idEstadoDestinoCoberturaSeg))
    errores.push('El estado de destino es obligatorio');
  if (falta(s.municipioOrigenCoberturaSeg))
    errores.push('El municipio de origen es obligatorio');
  if (falta(s.municipioDestinoCoberturaSeg))
    errores.push('El municipio de destino es obligatorio');

  if (activo(s.isRedondoSeg)) {
    if (sinElegirOCero(s.idPaisDestinoRedondoSeg))
      errores.push('El país de destino del viaje redondo es obligatorio');
    if (sinElegirOCero(s.idEstadoDestinoRedondoSeg))
      errores.push('El estado de destino del viaje redondo es obligatorio');
    if (falta(s.municipioDestinoRedondoSeg))
      errores.push('El municipio de destino del viaje redondo es obligatorio');
  }

  if (sinElegir(s.idUbicacionBienesSeg))
    errores.push('La ubicación de los bienes es obligatoria');
  if ([1, 3].includes(Number(s.idTransporteSeg))) {
    if (sinElegirOCero(s.idPuertoCargaSeg))
      errores.push('El puerto de carga es obligatorio');
    if (sinElegirOCero(s.idPuertoDescargaSeg))
      errores.push('El puerto de descarga es obligatorio');
  }

  if (sinElegir(s.idClienteSeg)) errores.push('El cliente es obligatorio');
  if (sinElegir(s.idDomicilioClienteSeg))
    errores.push('El domicilio del cliente es obligatorio');
};

//SEGURO DE CARGA (form-seguro-mercancia-safe.tsx)
export const validarCapturaCarga = (
  s: Captura,
  anioActual: number,
): string[] => {
  const errores: string[] = [];

  if (Number(s.idTipoContenedorUnoSeg) > 0) {
    if (falta(s.numContenedorUnoSeg))
      errores.push('El número del contenedor uno es obligatorio');
    else if (!validarNumeroContenedor(s.numContenedorUnoSeg))
      errores.push('El número del contenedor uno es incorrecto');
    if (sinElegir(s.idTamanoContenedorUnoSeg))
      errores.push('El tamaño del contenedor uno es obligatorio');
    if (sinElegir(s.idSumaAseguradaContenedorUnoSeg))
      errores.push('La suma asegurada del contenedor uno es obligatoria');
  }

  if (activo(s.isRemolqueFullSeg)) {
    if (falta(s.numContenedorDosSeg))
      errores.push('El número del contenedor dos es obligatorio');
    else if (!validarNumeroContenedor(s.numContenedorDosSeg))
      errores.push('El número del contenedor dos es incorrecto');
    if (sinElegir(s.idTamanoContenedorDosSeg))
      errores.push('El tamaño del contenedor dos es obligatorio');
    if (sinElegir(s.idSumaAseguradaContenedorDosSeg))
      errores.push('La suma asegurada del contenedor dos es obligatoria');
  }

  if (Number(s.modeloSeg) > anioActual)
    errores.push('El modelo del vehículo es incorrecto');

  if (sinElegir(s.idEmbarqueSeg))
    errores.push('El tipo de embarque es obligatorio');
  if (!activo(s.isGpsSeg)) errores.push('El GPS es obligatorio');
  if (sinElegirOCero(s.idTrasladoSeg))
    errores.push('El traslado es obligatorio');
  if (sinElegirOCero(s.idPaisOrigenSeg))
    errores.push('El país de origen de la mercancía es obligatorio');

  if (falta(s.mercanciaSeg)) errores.push('La mercancía es obligatoria');
  if (sinElegirOCero(s.idComoditySeg))
    errores.push('El commodity es obligatorio');
  if (sinElegirOCero(s.idEmpaqueSeg)) errores.push('El empaque es obligatorio');
  if (sinElegir(s.idMonedaSeg)) errores.push('La moneda es obligatoria');
  if (!(Number(s.costoMercanciaSeg) >= 1))
    errores.push('El valor de la mercancía no puede ser menor a 1');
  if (!falta(s.incrementalSeg) && !(Number(s.incrementalSeg) > 0))
    errores.push('El incrementable debe ser mayor a 0');

  if (activo(s.isContenedorAseguradoSeg) && sinElegir(s.idCarreteraSeg))
    errores.push('La carretera es obligatoria');

  reglasComunes(s, errores);
  return errores;
};

//SEGURO DE CONTENEDOR (form-seguro-contenedor-safe.tsx). EN EL ALTA LA PANTALLA ADEMAS REVISA EL DIGITO
//VERIFICADOR Y NO ACEPTA CERO EN TIPO, TAMAÑO Y SUMA; AL EDITAR SOLO EXIGE QUE ESTEN CAPTURADOS
export const validarCapturaContenedor = (
  s: Captura,
  esAlta: boolean,
): string[] => {
  const errores: string[] = [];
  const sinElegirContenedor = esAlta ? sinElegirOCero : sinElegir;

  if (falta(s.numGuiaSeg)) errores.push('La guía es obligatoria');
  if (sinElegirContenedor(s.idTipoContenedorUnoSeg))
    errores.push('El tipo de contenedor es obligatorio');
  if (falta(s.numContenedorUnoSeg))
    errores.push('El número de contenedor es obligatorio');
  else if (esAlta && !validarNumeroContenedor(s.numContenedorUnoSeg))
    errores.push(
      `El número de contenedor ${String(s.numContenedorUnoSeg).trim()} es incorrecto`,
    );
  if (sinElegirContenedor(s.idTamanoContenedorUnoSeg))
    errores.push('El tamaño del contenedor es obligatorio');
  if (sinElegirContenedor(s.idSumaAseguradaContenedorUnoSeg))
    errores.push('La suma asegurada del contenedor es obligatoria');

  if (sinElegir(s.idCarreteraSeg)) errores.push('La carretera es obligatoria');
  if (falta(s.rutaViajeSeg)) errores.push('La ruta del viaje es obligatoria');

  reglasComunes(s, errores);
  return errores;
};
