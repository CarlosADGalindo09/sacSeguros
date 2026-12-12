import { HttpException, HttpStatus } from '@nestjs/common';
import { PDFParse } from 'pdf-parse';

//DATOS QUE SE OBTIENEN DE LA CONSTANCIA DE SITUACION FISCAL (CSF) DEL SAT
export interface DatosConstanciaFiscal {
  nomBeneficiario: string;
  rfcB: string;
  codigoPostalB: string;
  //LA CSF ES DEL SAT, POR LO QUE EL PAIS SIEMPRE ES MEXICO
  pais: string;
  estado: string;
  municipioB: string;
  coloniaB: string;
  calleB: string;
  numExteriorB: string;
  numInteriorB: string;
}

//ETIQUETAS QUE APARECEN EN LA CSF. SE USAN PARA SABER DONDE TERMINA CADA VALOR
const ETIQUETAS = {
  rfc: 'RFC',
  curp: 'CURP',
  nombre: 'Nombre (s)',
  primerApellido: 'Primer Apellido',
  segundoApellido: 'Segundo Apellido',
  fechaInicio: 'Fecha inicio de operaciones',
  estatusPadron: 'Estatus en el padrón',
  fechaCambio: 'Fecha de último cambio de estado',
  nombreComercial: 'Nombre Comercial',
  razonSocial: 'Denominación/Razón Social',
  regimenCapital: 'Régimen Capital',
  codigoPostal: 'Código Postal',
  tipoVialidad: 'Tipo de Vialidad',
  nombreVialidad: 'Nombre de Vialidad',
  numeroExterior: 'Número Exterior',
  numeroInterior: 'Número Interior',
  colonia: 'Nombre de la Colonia',
  localidad: 'Nombre de la Localidad',
  municipio: 'Nombre del Municipio o Demarcación Territorial',
  entidad: 'Nombre de la Entidad Federativa',
  entreCalle: 'Entre Calle',
  yCalle: 'Y Calle',
  correo: 'Correo Electrónico',
  telFijoLada: 'Tel. Fijo Lada',
  telMovilLada: 'Tel. Móvil Lada',
  numero: 'Número',
  estadoDomicilio: 'Estado del domicilio',
  estadoContribuyente: 'Estado del contribuyente en el domicilio',
  fechaAltaDomicilio: 'Fecha de alta del domicilio',
  actividades: 'Actividades Económicas',
  regimenes: 'Regímenes',
  obligaciones: 'Obligaciones',
} as const;

type ClaveEtiqueta = keyof typeof ETIQUETAS;

const VOCALES: Record<string, string> = {
  a: '[aá]',
  e: '[eé]',
  i: '[ií]',
  o: '[oó]',
  u: '[uúü]',
  n: '[nñ]',
};

//CONVIERTE LA ETIQUETA EN UNA EXPRESION QUE ACEPTA ACENTOS O NO Y CUALQUIER CANTIDAD DE ESPACIOS
const patronEtiqueta = (etiqueta: string) =>
  etiqueta
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .split('')
    .map((caracter) => {
      const minuscula = caracter.toLowerCase();
      if (VOCALES[minuscula]) return VOCALES[minuscula];
      if (/\s/.test(caracter)) return '\\s*';
      return caracter.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
    })
    .join('');

const PATRON_RFC = /\b([A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3})\b/;

//LOS VALORES DE LA CSF VIENEN EN MAYUSCULAS: UNA PALABRA CON MINUSCULAS ES EL INICIO DE OTRO TEXTO
const recortarValor = (valor: string) =>
  valor
    .split(/\s(?=[A-ZÁÉÍÓÚÑ][a-záéíóúñ])/)[0]
    .replace(/\s+/g, ' ')
    .trim();

/**
 * UBICA TODAS LAS ETIQUETAS EN EL TEXTO Y TOMA COMO VALOR DE CADA UNA EL TEXTO HASTA LA SIGUIENTE ETIQUETA.
 * SOLO SE TOMA LA PRIMERA APARICION DE CADA ETIQUETA (LA CSF REPITE ALGUNAS EN OTRAS PAGINAS).
 */
const extraerValores = (
  texto: string,
): Partial<Record<ClaveEtiqueta, string>> => {
  const encontradas: { clave: ClaveEtiqueta; inicio: number; fin: number }[] =
    [];

  (Object.keys(ETIQUETAS) as ClaveEtiqueta[]).forEach((clave) => {
    //"Número:" NO DEBE COINCIDIR CON "Número Exterior:" NI "Número Interior:" (ESAS LLEVAN TEXTO ANTES DEL ":")
    const expresion = new RegExp(
      `(?<![A-Za-zÁÉÍÓÚÑáéíóúñ])${patronEtiqueta(ETIQUETAS[clave])}\\s*:`,
      'gi',
    );
    for (const coincidencia of texto.matchAll(expresion)) {
      encontradas.push({
        clave,
        inicio: coincidencia.index,
        fin: coincidencia.index + coincidencia[0].length,
      });
    }
  });

  encontradas.sort((a, b) => a.inicio - b.inicio);

  //SI UNA ETIQUETA CORTA QUEDA DENTRO DE UNA LARGA (EJ. "Número" DENTRO DE "Tel. Fijo Número") SE DESCARTA
  const sinTraslapes = encontradas.filter(
    (actual) =>
      !encontradas.some(
        (otra) =>
          otra !== actual &&
          otra.inicio <= actual.inicio &&
          otra.fin >= actual.fin &&
          otra.fin - otra.inicio > actual.fin - actual.inicio,
      ),
  );

  const valores: Partial<Record<ClaveEtiqueta, string>> = {};

  sinTraslapes.forEach((actual, indice) => {
    if (valores[actual.clave] !== undefined) return;
    const siguiente = sinTraslapes[indice + 1];
    valores[actual.clave] = recortarValor(
      texto.slice(actual.fin, siguiente ? siguiente.inicio : undefined),
    );
  });

  return valores;
};

const limitar = (valor: string | undefined, maximo: number) =>
  (valor ?? '').slice(0, maximo).trim();

//LEE EL PDF DE LA CSF Y REGRESA LOS DATOS PARA LLENAR LA CAPTURA DEL BENEFICIARIO
export const leerConstanciaFiscal = async (
  archivo: Buffer,
): Promise<DatosConstanciaFiscal> => {
  const parser = new PDFParse({ data: new Uint8Array(archivo) });

  let texto = '';
  try {
    const resultado = await parser.getText();
    texto = resultado.text.replace(/\s+/g, ' ');
  } catch {
    throw new HttpException(
      'No se pudo leer el archivo PDF',
      HttpStatus.UNPROCESSABLE_ENTITY,
    );
  } finally {
    await parser.destroy();
  }

  const valores = extraerValores(texto);

  const rfc = (
    valores.rfc?.match(PATRON_RFC)?.[1] ??
    texto.match(PATRON_RFC)?.[1] ??
    ''
  ).toUpperCase();

  if (
    !rfc ||
    !/CONSTANCIA\s+DE\s+SITUACI[OÓ]N\s+FISCAL|C[EÉ]DULA\s+DE\s+IDENTIFICACI[OÓ]N\s+FISCAL/i.test(
      texto,
    )
  ) {
    throw new HttpException(
      'El archivo no parece ser una Constancia de Situación Fiscal. Si es una imagen escaneada, descarga la constancia original del SAT.',
      HttpStatus.UNPROCESSABLE_ENTITY,
    );
  }

  //PERSONA MORAL: DENOMINACION. PERSONA FISICA: NOMBRE + APELLIDOS
  const razonSocial =
    valores.razonSocial ||
    [valores.nombre, valores.primerApellido, valores.segundoApellido]
      .filter(Boolean)
      .join(' ');

  //"CALLE" ES EL TIPO DE VIALIDAD POR DEFECTO; OTROS TIPOS (AVENIDA, BOULEVARD...) SE ANTEPONEN AL NOMBRE
  //EL SAT AGREGA LA ABREVIATURA ENTRE PARENTESIS: "AVENIDA (AV.)"
  const tipoVialidad = (valores.tipoVialidad ?? '')
    .replace(/\s*\(.*?\)/g, '')
    .trim()
    .toUpperCase();
  const calle = [
    tipoVialidad && tipoVialidad !== 'CALLE' ? tipoVialidad : '',
    valores.nombreVialidad,
  ]
    .filter(Boolean)
    .join(' ');

  return {
    nomBeneficiario: limitar(razonSocial, 60),
    rfcB: rfc,
    codigoPostalB: valores.codigoPostal?.match(/\d{5}/)?.[0] ?? '',
    pais: 'MÉXICO',
    estado: limitar(valores.entidad, 60),
    municipioB: limitar(valores.municipio, 250),
    coloniaB: limitar(valores.colonia, 60),
    calleB: limitar(calle, 60),
    numExteriorB: limitar(valores.numeroExterior, 50),
    numInteriorB: limitar(valores.numeroInterior, 50),
  };
};

//VERIFICA QUE EL ARCHIVO SEA REALMENTE UN PDF (NO SOLO POR LA EXTENSION)
export const validarArchivoPdf = (
  archivo: Express.Multer.File | undefined,
): Express.Multer.File => {
  if (!archivo) {
    throw new HttpException(
      'Selecciona el archivo PDF de la constancia',
      HttpStatus.BAD_REQUEST,
    );
  }

  if (archivo.buffer.subarray(0, 5).toString('latin1') !== '%PDF-') {
    throw new HttpException(
      'El archivo debe ser un PDF',
      HttpStatus.UNPROCESSABLE_ENTITY,
    );
  }

  return archivo;
};
