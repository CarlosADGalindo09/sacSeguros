//PLANTILLA HTML DE LA COTIZACION INTEGRAL (11 PAGINAS TAMAÑO CARTA). REPRODUCE EL DISEÑO DE CANVA:
//TODAS LAS MEDIDAS ESTAN EN pt (CARTA = 612 x 792 pt) PARA QUE COINCIDAN CON LAS DEL PDF ORIGINAL.
//LOS TEXTOS SE EDITAN AQUI; DE IMAGEN SOLO QUEDAN EL LOGO, LAS FOTOS Y EL FONDO DE LA CONTRAPORTADA

import { COSTO_MINIMO_POLIZA, escaparHtml } from './plantilla-cotizacion-carga';
import { ICONOS_INTEGRAL, IconoIntegral } from './iconos-cotizacion-integral';

//LOS MONTOS Y LA FECHA LLEGAN YA FORMATEADOS
interface DatosContenedor {
  sumaAsegurada: string;
  costo: string;
}

export interface DatosCotizacionIntegral {
  cliente: string;
  folio: string;
  fecha: string;
  //null = NO MOSTRAR LA CUOTA
  cuota: string | null;
  contenedores: {
    seco: DatosContenedor;
    refrigerado: DatosContenedor;
    isotanque: DatosContenedor;
  };
}

//RECURSOS EN BASE64 (data:...) PARA QUE PUPPETEER NO DEPENDA DE ACCESO HTTP NI DE FUENTES INSTALADAS EN EL SERVIDOR
export interface RecursosCotizacionIntegral {
  logo: string;
  portada: string;
  quienesSomos: string;
  equipo: string;
  riesgosCamion: string;
  riesgosBarco: string;
  contraportada: string;
  fuenteRegular: string;
  fuenteBold: string;
}

const EQUIPOS: { icono: IconoIntegral; nombre: string }[] = [
  { icono: 'equipo', nombre: 'Equipo de operaciones' },
  { icono: 'audifonos', nombre: 'Equipo de experiencia al cliente' },
  { icono: 'documento', nombre: 'Equipo de siniestros' },
  { icono: 'balanza', nombre: 'Equipo de legal' },
];

const RIESGOS_TRANSPORTE: { icono: IconoIntegral; texto: string }[] = [
  {
    icono: 'persona',
    texto: '<b>Robo total y parcial,</b> durante el tránsito',
  },
  { icono: 'alerta', texto: '<b>Accidentes carreteros</b>' },
  { icono: 'caja', texto: '<b>Daños a la mercancía</b> por maniobras' },
  {
    icono: 'reloj',
    texto:
      '<b>Retrasos logísticos</b> derivados de inseguridad, fallas mecánicas',
  },
  {
    icono: 'ubicacion',
    texto: '<b>Exposición elevada</b> en rutas consideradas de alto riesgo',
  },
  {
    icono: 'gancho',
    texto: '<b>Riesgos operativos</b> en carga y descarga de maniobras',
  },
];

//icono null = SIGNO DE PESOS
const IMPACTO_OPERACION: { icono: IconoIntegral | null; texto: string }[] = [
  { icono: null, texto: '<b>Pérdidas económicas</b> importantes' },
  { icono: 'cadena', texto: '<b>Afectación en la</b> cadena de suministro' },
  {
    icono: 'documento',
    texto: '<b>Incumplimiento con</b> clientes y contratos',
  },
];

const MEDIOS_TRANSPORTE = ['Marítimo', 'Aéreo', 'Ferrocarril', 'Terrestre'];

const CONDICIONES: { icono: IconoIntegral; titulo: string; texto: string }[] = [
  {
    icono: 'persona',
    titulo: 'Beneficiario',
    texto:
      'El propietario de la carga que ostente el momento de ocurrir el siniestro.',
  },
  {
    icono: 'portapapeles',
    titulo: 'Tipo de cobertura',
    texto: 'Constancia de embarque específica por viaje.',
  },
  { icono: 'calendario', titulo: 'Vigencia', texto: 'Un VIAJE.' },
  {
    icono: 'ubicacion',
    titulo: 'Origen y destino',
    texto:
      'Desde el lugar en que el asegurado así lo solicite, hasta su destino final, incluye trayectos internacionales, nacionales o urbanos.',
  },
  {
    icono: 'camion',
    titulo: 'Medios de transporte',
    texto: `<span class="medios">${MEDIOS_TRANSPORTE.map((medio) => `<span>${medio}</span>`).join('')}</span>`,
  },
];

const BIENES_CUBIERTOS = [
  'Bebidas',
  'Carnes congeladas',
  'Frutas y verduras',
  'Equipo de cómputo y accesorios',
  'Equipo de contratistas',
  'Electrónicos',
  'Hule',
  'Madera',
  'Materiales',
  'Maquinaria agrícola',
  'Medicinas',
  'Muebles',
  'Papel',
  'Químico',
  'Textiles',
  'Vidrio',
];

//UNA LISTA POR COLUMNA. LA NUMERACION ES CORRIDA
const COBERTURAS = [
  [
    'Riesgos ordinarios de tránsito (R.O.T.)',
    'Incendio, rayo y explosión',
    'Caída de avión',
    'Descarrilamiento de carro de ferrocarril',
    'Colisión',
    'Rotura o hundimiento de puentes',
    'Hundimiento de embarcaciones',
    'Auto ignición',
    'Varadura',
    'Maniobras de carga, transbordo o descarga',
    'Sacrificio de avería gruesa',
    'Ratería, pillería o rapiña a consecuencia de un R.O.T.',
    'Dobladura, raspadura, abolladura, rayadura, a consecuencia de un R.O.T.',
    'Rotura o rajadura',
    'Robo y/o asalto con violencia',
    'Sacrificio de avería gruesa',
    'Mojadura',
    'Oxidación',
  ],
  [
    'Bodega a bodega',
    'Etiquetas y envolturas',
    'Salvamentos y marcas de fábrica',
    'Baratería',
    'Hechazón',
    'Barredura',
    'Clasificación de buques del instituto',
    'Estadía por 90 días',
    'Devoluciones',
    'Desempaque diferido (15 días) para mercancía en general',
    'Desempaque diferido (7 días) para bienes perecederos',
    'Bienes a granel',
    'Productos refrigerados',
    'Cambio de viaje',
    'Captura, secuestro, embargo preventivo, restricción o detención',
    'Cláusula de tránsito',
    'Renuncia de subrogación en contra de filiales y/o subsidiarias',
    'Huelgas y alborotos populares',
  ],
  [
    'Equipo crítico',
    'Estadía en recintos no fiscales hasta por 72 hrs.',
    'Cláusula de reemplazo del instituto',
    'Disturbios laborales, motines o desórdenes civiles',
    'Variaciones del transporte',
    'Interrupción en el transporte',
    'Percnota (8hrs.)',
    'Errores u omisiones',
    'Estadía en proceso de cruce fronterizo (8 días)',
    'Interés contingente',
    'Maniobras de alijo',
    'Par y juego',
    'Perdida de bultos enteros',
    'Actos de autoridad',
    'Volcadura o descarrilamiento',
    'Robo total / Robo parcial',
  ],
];

const DEDUCIBLES: { porcentaje: string; texto: string; destacado?: boolean }[] =
  [
    {
      porcentaje: '0%',
      texto: 'Tránsitos internacionales marítimos y aéreos.',
    },
    {
      porcentaje: '0%',
      texto: `Robo cualquier modalidad, volcadura y fallas en el sistema de refrigeración (validar commodities y sublimites que
            aplican), mercancía general hasta usd $1,000,000.00`,
    },
    {
      porcentaje: '0%',
      texto:
        'Pescados y Mariscos/Alimentos frescos y/o Perecederos hasta usd $500,000.00',
    },
    { porcentaje: '0%', texto: 'para los demás riesgos cubiertos.' },
    {
      porcentaje: '0%',
      texto: `al momento de ocurrencia del siniestro para toda y cada pérdida ocasionada por el riesgo de fallas en el sistema de
            refrigeración. <b class="naranja">Deducible temporal de 12 horas de interrupción continua en el Thermoking.</b>`,
    },
    {
      porcentaje: '15%',
      texto: 'Mercancía sensible a robo a partir de USD$200,001.00',
      destacado: true,
    },
  ];

const BIENES_SENSIBLES_ROBO = [
  'Abarrotes, vinos y licores',
  'Acero y Aluminio (cualquier presentación)',
  'Electrodomésticos/Línea blanca y (refacciones/accesorios)',
  'Material de construcción',
  'Moda/Fashion: textiles (ropa, telas, tejidos, tapetes, alfombras, hilos, hilazas, listones, estambres), gorras/sombreros, calzado, bolsos/carteras y lentes/gafas y (accesorios)',
];

const MERCANCIAS_DEDUCIBLE_15 = [
  '<b>Cobre</b> (en cualquier presentación)',
  '<b>Farmacéuticos</b>',
  `<b>Equipos electrónicos de consumo</b>, enunciando pero no limitando como: <b>Equipos de cómputo</b>, laptops, desktops,
        tabletas electrónicas, televisores y/o pantallas, equipos de audio y/o video, cámaras fotográficas, videojuegos, consolas,
        ya sean los ítems en mención, sus refacciones y/o sus accesorios.`,
  '<b>Vehículos automotores</b>, en cualquier medio de transporte',
];

const CIFRAS_MONITOREO = [
  { cifra: '24/7', texto: 'Central de Seguridad con monitoreo continuo' },
  { cifra: '15 min', texto: 'Reporte mínimo de posicionamiento' },
  { cifra: '911', texto: 'Aviso inmediato a autoridades en tránsito mexicano' },
];

const MONITOREO_SATELITAL = [
  `<b>Monitoreo del GPS de la unidad transportadora</b> (tractocamión): Puede ser llevado a cabo por <b>el mismo Solicitante
    y/o Beneficiario</b> o en su defecto por una <b>empresa especializada en este servicio</b>, cualquiera de las opciones
    mencionadas que cuente con una Central de Seguridad para Monitoreo con operatividad <b>24/7</b> y aplica para todos y cada uno
    de los embarques que queden asegurados y que circulen en modalidad terrestre desde su salida a ruta hasta su destino final, ya
    sean con unidades transportadoras (tractocamión de arrastre) propias y/o de terceros, sin importar cuales son los bienes
    asegurados y cual es el valor de los mismos, dichas unidades deberán contar con la instalación de un dispositivo de
    geoposicionamiento satelital (GPS) operativo y funcional durante todo el trayecto.`,
  `<b>Este GPS además, debe ser Monitoreado Satelitalmente y de manera activa (constante)</b> con el propósito de asegurarse de
    que dicho dispositivo esté reportando <b>al menos cada 15 minutos</b> el posicionamiento de latitud y longitud del embarque,
    con el objetivo de que en caso de una incidencia (parada o desviación de ruta no programada o autorizadas, o falta de
    localización del operador) el monitorista que está ejecutando dicho monitoreo active un Protocolo de Reacción en el cual se
    incluya hacer un <b>aviso INMEDIATO</b> a las autoridades correspondientes y en caso de ser un tránsito terrestre mexicano,
    hacer el <b>reporte ante el 911</b>.`,
  `Así mismo la empresa encargada de esta actividad debe contemplar dentro del Monitoreo Satelital que se lleve a cabo el
    registro o bitácora del posicionamiento de la unidad sobre la ruta programada. Esta bitácora debe contemplar un listado que
    enuncie un registro al menos en cada 15 minutos en donde se muestre la hora con minutos y las coordenadas de latitud y
    longitud conforme la unidad se va posicionando en la ruta. Dicha bitácora debe contener los datos completos de la empresa que
    llevó a cabo el servicio de monitoreo, la fecha y hora en la que comenzó dicho servicio, las placas y el número económico de
    la unidad transportista que fue objeto del servicio de Monitoreo Satelital.`,
];

const VENTAJAS: { icono: IconoIntegral; texto: string; naranja?: boolean }[] = [
  { icono: 'escudo', texto: 'Carga Protegida' },
  { icono: 'rayo', texto: 'Emisión inmediata', naranja: true },
  { icono: 'persona', texto: 'Asesoría especializada' },
  { icono: 'escudoHueco', texto: 'Respaldo permanente' },
];

interface Garantia {
  icono: IconoIntegral;
  titulo: string;
  texto: string;
  destacada?: boolean;
}

const GARANTIAS_IZQUIERDA: Garantia[] = [
  {
    icono: 'radio',
    titulo: 'EQUIPO DE RADIOCOMUNICACIÓN',
    texto: `Los conductores deberán utilizar <b>equipos de radiocomunicación y/o teléfonos celulares para mantener contacto
            constante</b> con la central de rastreo y monitoreo, y aviso inmediato en caso de cualquier contingencia.`,
  },
  {
    icono: 'luna',
    titulo: 'PERNOCTA (Parada de descanso)',
    texto: `Deberá realizarse en lugares debidamente cerrados.
            <b class="naranja">Requisitos Patios y Bodegas de Terceros (Incluye Cruce Fronterizo)</b>
            <ul>
                <li>Vigilancia física 24 horas.</li>
                <li>Control de acceso vehicular y peatonal con guardias capacitados.</li>
                <li>CCTV digital con respaldo mínimo de 30 días.</li>
                <li>Iluminación suficiente para visibilidad del CCTV.</li>
                <li>Barda perimetral de 2.5 m con malla y púas/concertina.</li>
                <li>Alarma contra robo e incendio en funcionamiento.</li>
            </ul>
            Asimismo se podrán realizar paradas en gasolineras con tiendas de conveniencia con espacio para estacionarse de
            camiones o destacamentos de la Policía Federal Preventiva o de Caminos, o casetas de peaje o cobro (hasta un radio
            máximo de 200 mts) con respecto a éstas áreas o en paradores designados por las autoridades competentes para
            camiones de Servicio Público Federal, <b>por un lapso no mayor a 8 hrs</b> continuas en dichos lugares. <b>En
            ninguna circunstancia</b> los vehículos de transporte terrestre se dejarán estacionados en sitios o lugares en los
            cuáles la iluminación sea insuficiente y/o no exista protección policial o privada a menos que se deba a una falla
            súbita e imprevista del medio de transporte. En cualquier caso, los vehículos no podrán abandonarse <b>por más de
            seis horas naturales.</b>`,
  },
  {
    icono: 'camion',
    titulo: 'TERRESTRE',
    texto: `Para cualquier transporte terrestre, el Solicitante y/o el Beneficiario garantizará el uso de caminos de cuota
            cuando estén disponibles, no sobrepasar el límite de capacidad de carga y/o dimensiones máximas especificadas para
            el camión y/o el contenedor (establecidas por la S.C.T. y/o autoridad equivalente en el extranjero). Bienes tapados
            con lonas en vehículos abiertos.`,
  },
  {
    icono: 'escudo',
    titulo: 'SELLOS',
    texto: `Cajas, contenedores y tráileres deberán estar cerrados con sellos de seguridad, candados de acero o naval locks.
            (Nota: se recomienda tomar una fotografía del sello o condado previo a su salida a ruta).`,
  },
];

const GARANTIAS_DERECHA: Garantia[] = [
  {
    icono: 'ubicacion',
    titulo: 'RUTAS',
    texto: `Programadas con control de tiempos sin permitir paradas por personales. Única y exclusivamente quedarán
            autorizadas las paradas en ruta de embarques terrestres en los siguientes casos y/o supuestos: En caso de que la
            ruta empleada en el transporte requiera realizar paradas por reabastecimiento de combustible, necesidades
            fisiológicas del chofer y/o alimentación, estas paradas deberán ser realizadas después de haber transcurrido los
            primeros <b>100 Km.</b> desde el origen del embarque, cualquier otro tipo de parada ajena o no relacionada a la
            actividad comercial del Solicitante y/o Beneficiario está totalmente prohibida.`,
  },
  {
    icono: 'termometro',
    titulo: 'REFRIGERADOS',
    texto: `Para que surta efecto la cobertura a consecuencia de fallas en sistema de refrigeración, se deberán utilizar
            cajas refrigeradas con una antigüedad máxima de <b>15 años</b> y cumplir con lo establecido en la Cláusula de
            Productos Refrigerados.`,
  },
  {
    icono: 'barco',
    titulo: 'MARÍTIMO',
    texto: `Para el transporte en buque, el Asegurado garantiza la transportación <b>bajo cubierta</b> a menos que la
            mercancía sea transportada dentro de contenedor cerrado en buque porta contenedores.`,
  },
  {
    icono: 'satelite',
    titulo: 'CUSTODIA SATELITAL*',
    texto: `<b>Custodia satelital</b> Para mercancía general con valor desde <b>$300,000&nbsp;USD</b><br>
            Para mercancías <b>sensibles a robo</b> con valor desde <b>$80,000&nbsp;USD</b><br>
            Para alimentos frescos, pescados, mariscos, <b>perecederos</b> con valor desde <b>$140,001&nbsp;USD</b>`,
  },
  {
    icono: 'escudo',
    titulo: 'CUSTODIA SATELITAL + CUSTODIA ARMADA',
    texto: `Para las siguientes mercancías con valor <b>desde $150,000 USD:</b>
            <ul>
                <li>Farmacéuticos</li>
                <li>Cobre (en cualquier presentación)</li>
            </ul>`,
    destacada: true,
  },
  {
    icono: 'megafono',
    titulo: 'OPERACIÓN',
    texto:
      'Prohibido descargar/recibir fuera de horario laboral (solo recepción y entrega programadas).',
  },
];

const RIESGOS_CONTENEDOR: {
  icono: IconoIntegral;
  texto: string;
  exclusion?: boolean;
}[] = [
  { icono: 'escudo', texto: '<b>Robo total.</b>' },
  {
    icono: 'contenedor',
    texto:
      '<b>Limpieza extraordinaria del contenedor hasta por USD$600.00</b> derivado de un riesgo cubierto',
  },
  {
    icono: 'camion',
    texto:
      '<b>Riesgos ordinarios de tránsito:</b> colisión, volcadura, incendio, rayo, explosión, hundimiento y caída de puentes',
  },
  {
    icono: 'gancho',
    texto: '<b>Maniobras de rescate hasta por USD$3,000.00</b>',
  },
  { icono: 'reloj', texto: '<b>Demoras en exceso (HDI)</b>' },
  {
    icono: 'escudo',
    texto:
      '<b>Se excluyen los daños y/o pérdida causados por actos de terrorismo</b>',
    exclusion: true,
  },
];

const CONTACTO: { icono: IconoIntegral; texto: string }[] = [
  {
    icono: 'ubicacion',
    texto: 'Av. Fiestas de Mayo S/N C.P. 28869<br>Manzanillo, Colima, México',
  },
  { icono: 'telefono', texto: '<b>Teléfono fijo:</b> 314 114 1622' },
  { icono: 'celular', texto: '<b>Celulares:</b> 314 141 8113 / 55 6296 6712' },
  { icono: 'correo', texto: '<b>Correo:</b> info@sacseguros.com.mx' },
  { icono: 'globo', texto: '<b class="sitio">www.sacseguros.mx</b>' },
];

//TOMA EL COLOR DEL TEXTO DEL CONTENEDOR. lado = TAMAÑO (pt) DEL LADO MAS LARGO DEL ICONO
const icono = (nombre: IconoIntegral, lado: number): string => {
  const { ancho, alto, trazo } = ICONOS_INTEGRAL[nombre];
  const escala = lado / Math.max(ancho, alto);
  return `<svg style="width: ${(ancho * escala).toFixed(2)}pt; height: ${(alto * escala).toFixed(2)}pt;" viewBox="0 0 ${ancho} ${alto}"><path d="${trazo}" fill="currentColor"/></svg>`;
};

//ICONO DENTRO DE UN CIRCULO. POR DEFECTO ES NARANJA SOBRE AZUL; clase CAMBIA LOS COLORES
const circulo = (
  nombre: IconoIntegral,
  diametro: number,
  lado: number,
  clase = '',
): string =>
  `<span class="circulo ${clase}" style="width: ${diametro}pt; height: ${diametro}pt;">${icono(nombre, lado)}</span>`;

const encabezado = (logo: string, titulo: string): string => `
    <div class="franja"></div>
    <div class="titulo">${titulo}</div>
    <div class="logo"><img src="${logo}" alt="SAC Seguros y Asesoría al Comercio"></div>`;

const tarjetaGarantia = (garantia: Garantia): string => `
    <div class="garantia ${garantia.destacada ? 'destacada' : ''}">
        <div class="garantia-titulo">${circulo(garantia.icono, 27, 13.75, garantia.destacada ? 'azul-en-blanco' : 'intenso')}<h4>${garantia.titulo}</h4></div>
        <div class="garantia-texto">${garantia.texto}</div>
    </div>`;

//SI SE PIDIO OCULTAR LA CUOTA, LA TARJETA MUESTRA LA PRIMA MINIMA PARA QUE NO QUEDE UN HUECO
const tarjetaCuota = (cuota: string | null): string => {
  if (cuota === null) {
    return `
            <h3>PRIMA MÍNIMA</h3>
            <div class="cifra mediana">${COSTO_MINIMO_POLIZA}</div>
            <p>*Aplica en todos los casos, <b>más IVA.</b></p>`;
  }

  const tamanio =
    cuota.length > 6 ? 'chica' : cuota.length > 4 ? 'mediana' : '';
  return `
        <h3>CUOTA</h3>
        <div class="cifra ${tamanio}">${escaparHtml(cuota)}</div>
        <p>*En todos los casos aplica una prima mínima de <b>${COSTO_MINIMO_POLIZA} más IVA.</b></p>`;
};

const filaContenedor = (
  tipo: string,
  { sumaAsegurada, costo }: DatosContenedor,
  fondo = '',
): string => `
    <div class="celda ${fondo}">${tipo}</div>
    <div class="celda monto ${fondo}">${sumaAsegurada}</div>
    <div class="celda monto ${fondo}">${costo}</div>`;

const estilos = ({
  fuenteRegular,
  fuenteBold,
}: RecursosCotizacionIntegral): string => `
    @font-face { font-family: 'Montserrat'; font-weight: 400; src: url('${fuenteRegular}') format('truetype'); }
    @font-face { font-family: 'Montserrat'; font-weight: 700; src: url('${fuenteBold}') format('truetype'); }

    @page { size: 612pt 792pt; margin: 0; }

    :root {
        --azul: #0b3a82;
        --azul-titulo: #14357a;
        --azul-texto: #1f2f55;
        --naranja: #f26a1b;
        --naranja-claro: #ff8a3d;
        --fondo: #eef3fa;
        --celeste: #dfe8f5;
        --linea: #cdd8ea;
        --gris: #44516b;
        --gris-claro: #5d6b86;
        --durazno: #fff1e6;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
        font-family: 'Montserrat', Arial, Helvetica, sans-serif;
        background: #fff;
        color: var(--azul-texto);
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
    }

    .pagina { position: relative; width: 612pt; height: 792pt; overflow: hidden; break-after: page; background: var(--fondo); }
    .pagina:last-child { break-after: auto; }
    .bloque { position: absolute; left: 30pt; width: 552pt; }
    .naranja { color: var(--naranja); }
    svg { display: block; flex: none; }

    /* ENCABEZADO */
    .franja { position: absolute; inset: 0 0 auto 0; height: 105pt; background: var(--azul); border-bottom: 6pt solid var(--naranja); }
    .titulo { position: absolute; left: 30pt; top: 0; width: 430pt; height: 99pt; display: flex; flex-direction: column; justify-content: center; color: #fff; }
    .titulo h1 { font-size: 27pt; line-height: 1.2; }
    .titulo h2 { font-size: 11.25pt; line-height: 1.3; font-weight: 400; color: var(--naranja-claro); margin-top: 5pt; }
    .p6 .titulo h1, .p7 .titulo h1 { font-size: 42pt; }
    .logo { position: absolute; left: 471pt; top: 15pt; width: 111pt; height: 73.5pt; border-radius: 12pt; background: #fff; display: flex; align-items: center; justify-content: center; }
    .logo img { width: 90pt; }

    .circulo { flex: none; display: flex; align-items: center; justify-content: center; border-radius: 50%; background: var(--azul); color: var(--naranja-claro); }
    .circulo.intenso { color: var(--naranja); }
    .circulo.blanco { color: #fff; }
    .circulo.naranja-en-blanco { background: #fff; color: var(--naranja); }
    .circulo.azul-en-blanco { background: #fff; color: var(--azul); }
    .circulo.blanco-en-naranja { background: var(--naranja); color: #fff; }
    .circulo.naranja-en-celeste { background: var(--celeste); color: var(--naranja); }
    .circulo.rojo-en-celeste { background: var(--celeste); color: #c0392b; }

    .barra { display: flex; align-items: center; justify-content: center; background: var(--azul); border-radius: 6pt; color: #fff; font-weight: 700; letter-spacing: 2.4pt; }

    /* PIE NARANJA (PAGINAS 2 Y 3) */
    .pie { position: absolute; inset: auto 0 0 0; padding: 0 36pt; display: flex; align-items: center; background: var(--naranja); color: #fff; }
    .pie p { margin-left: 18pt; padding-left: 18pt; border-left: 0.75pt solid #fff; min-height: 66pt; display: flex; align-items: center; }

    /* PAGINA 1: PORTADA */
    .p1 { background: var(--azul); color: #fff; }
    .cliente { position: absolute; left: 30pt; top: 33pt; width: 364.5pt; height: 51.75pt; border-bottom: 1.5pt solid var(--naranja); font-size: 13.5pt; line-height: 16.5pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5pt; overflow: hidden; overflow-wrap: anywhere; }
    .cliente.largo { font-size: 11pt; line-height: 13.5pt; letter-spacing: 0; }
    .cliente.muy-largo { font-size: 9.5pt; line-height: 12pt; letter-spacing: 0; }
    .folio { position: absolute; left: 30pt; top: 90.4pt; font-size: 10pt; line-height: 18pt; }
    .folio b { margin-right: 7pt; }
    .p1 .logo { left: 424.5pt; top: 30pt; width: 157.5pt; height: 97.5pt; border-radius: 13.5pt; }
    .p1 .logo img { width: 111pt; }
    .p1 h1 { position: absolute; left: 30pt; top: 178.8pt; font-size: 63pt; line-height: 70.5pt; }
    .p1 h1 span { color: var(--naranja-claro); }
    .p1 h2 { position: absolute; left: 30pt; top: 333pt; font-size: 27pt; line-height: 33pt; font-weight: 400; }
    .portada { position: absolute; left: 0; top: 420pt; width: 612pt; height: 180pt; object-fit: cover; }
    .portada-linea { position: absolute; left: 0; top: 600pt; width: 612pt; height: 6pt; background: var(--naranja); }
    .lema { position: absolute; left: 36pt; top: 657pt; width: 546pt; height: 72pt; display: flex; align-items: center; font-size: 13.5pt; line-height: 19.5pt; }
    .lema p { margin-left: 18pt; padding-left: 16.5pt; border-left: 1.5pt solid var(--naranja); height: 72pt; display: flex; align-items: center; }
    .lema b { color: var(--naranja-claro); }

    /* PAGINA 2: QUIENES SOMOS */
    .p2 .titulo h1 { font-size: 28.5pt; }
    .experiencia-foto { position: absolute; left: 192pt; top: 118.5pt; width: 390pt; height: 247.5pt; border-radius: 12pt; object-fit: cover; }
    .experiencia { position: absolute; left: 30pt; top: 118.5pt; width: 180pt; height: 247.5pt; border-radius: 12pt; background: var(--azul); color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; font-size: 15pt; line-height: 18.75pt; font-weight: 700; }
    .experiencia strong { font-size: 82.5pt; line-height: 84pt; color: var(--naranja-claro); }
    .propuestas { top: 390pt; height: 225pt; display: grid; grid-template-columns: 1fr 1fr; gap: 12pt; }
    .propuesta { padding: 21pt 12pt 0; background: #fff; border-radius: 12pt; }
    .propuesta h3 { margin-top: 16.5pt; min-height: 45pt; font-size: 11pt; line-height: 15pt; font-weight: 400; color: var(--azul-titulo); }
    .propuesta p { margin-top: 23pt; font-size: 9.5pt; line-height: 12.75pt; color: var(--gris); }
    .p2 .pie { height: 150pt; font-size: 12.75pt; line-height: 18pt; }

    /* PAGINA 3: EQUIPO */
    .equipo-foto { position: absolute; left: 30pt; top: 160.5pt; width: 240pt; height: 174pt; border-radius: 12pt; object-fit: cover; }
    .especialistas { position: absolute; left: 292.5pt; top: 178pt; color: var(--azul-titulo); font-size: 16.5pt; line-height: 20pt; font-weight: 700; white-space: nowrap; }
    .especialistas strong { display: block; font-size: 66pt; line-height: 80pt; color: var(--naranja-claro); }
    .equipos { top: 427.5pt; height: 147pt; display: grid; grid-template-columns: repeat(4, 127.5pt); gap: 13.5pt; }
    .equipos div { padding: 18pt 9pt 0; background: #fff; border-radius: 12pt; display: flex; flex-direction: column; align-items: center; text-align: center; font-size: 11.25pt; line-height: 14.25pt; font-weight: 700; color: var(--azul-titulo); }
    .equipos .circulo { margin-bottom: 11.5pt; }
    .p3 .pie { height: 132pt; font-size: 15pt; line-height: 21pt; }

    /* PAGINA 4: DIAGNOSTICO DE RIESGOS */
    .p4 .titulo h1 { font-size: 24pt; }
    .p4 .titulo h2 { font-size: 15pt; margin-top: 0; }
    .introduccion { position: absolute; left: 30pt; top: 122pt; width: 290pt; font-size: 9.75pt; line-height: 14.25pt; }
    .riesgos-camion { position: absolute; left: 375pt; top: 120pt; width: 237pt; height: 105pt; object-fit: cover; }
    .riesgos { position: absolute; top: 243pt; width: 270pt; height: 357pt; background: #fff; border-radius: 12pt; overflow: hidden; }
    .riesgos h3 { height: 30pt; display: flex; align-items: center; justify-content: center; border-radius: 12pt; background: var(--azul); color: #fff; font-size: 10.5pt; }
    .riesgo { height: 53pt; margin: 0 12pt; display: flex; align-items: center; gap: 10.5pt; font-size: 9.75pt; line-height: 13.5pt; }
    .riesgo p { flex: 1; height: 100%; display: flex; align-items: center; border-bottom: 0.75pt solid var(--linea); }
    .riesgo:last-of-type p { border-bottom: none; }
    .riesgos.impacto h3 { background: var(--naranja); font-size: 9.5pt; }
    .impacto .riesgo { height: 49pt; font-size: 9pt; }
    .impacto .circulo { font-size: 16.5pt; font-weight: 700; }
    .impacto img { position: absolute; left: 0; bottom: 0; width: 270pt; height: 175.5pt; object-fit: cover; }
    .soluciones { top: 618pt; height: 112.5pt; padding: 0 21pt; display: flex; align-items: center; gap: 21pt; background: var(--azul); border-radius: 12pt; color: #fff; font-size: 12pt; line-height: 18pt; }

    /* PAGINA 5: PROPUESTA COMERCIAL */
    .condiciones { position: absolute; left: 30pt; top: 121.5pt; width: 337.5pt; height: 271.5pt; display: flex; flex-direction: column; justify-content: space-between; }
    .condicion { display: flex; gap: 12pt; }
    .condicion > div { flex: 1; padding-bottom: 6pt; border-bottom: 0.75pt solid var(--linea); font-size: 9pt; line-height: 12.75pt; }
    .condicion:last-child > div { padding-bottom: 0; border-bottom: none; }
    .condicion h4 { font-size: 10.5pt; line-height: 13pt; margin-bottom: 3pt; color: var(--azul-titulo); }
    .medios { display: flex; gap: 4.5pt; padding-top: 3pt; }
    .medios span { width: 66pt; height: 22.5pt; border-radius: 12pt; background: var(--celeste); color: var(--azul-titulo); display: flex; align-items: center; justify-content: center; font-size: 8pt; font-weight: 700; }
    .cuota { position: absolute; left: 384pt; top: 121.5pt; width: 198pt; height: 271.5pt; padding: 18pt 20pt 28pt; border-radius: 12pt; background: var(--azul); color: #fff; text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: space-between; }
    .cuota h3 { font-size: 12pt; line-height: 18pt; letter-spacing: 2.2pt; padding-bottom: 9pt; }
    .cuota h3::after { content: ''; display: block; width: 66pt; margin: 9pt auto -9pt; border-top: 1.5pt solid var(--naranja); }
    .cuota .cifra { font-size: 51pt; line-height: 62pt; font-weight: 700; color: var(--naranja-claro); white-space: nowrap; }
    .cuota .cifra.mediana { font-size: 38pt; }
    .cuota .cifra.chica { font-size: 26pt; }
    .cuota p { font-size: 9.75pt; line-height: 13.5pt; }
    .p5 .barra { top: 415.5pt; height: 28.5pt; font-size: 10.5pt; }
    .bienes-texto { top: 452pt; text-align: center; font-size: 9pt; line-height: 13pt; }
    .bienes { top: 489pt; display: grid; grid-template-columns: repeat(4, 129pt); grid-auto-rows: 40.5pt; gap: 9pt 12pt; }
    .bienes div { padding: 0 8pt; display: flex; align-items: center; justify-content: center; text-align: center; background: var(--celeste); border-radius: 9pt; font-size: 9pt; line-height: 11.25pt; font-weight: 700; color: var(--azul-titulo); }
    .bienes-excepto { top: 690pt; text-align: center; font-size: 8.25pt; line-height: 12pt; color: var(--gris-claro); }

    /* PAGINA 6: COBERTURAS */
    .coberturas { top: 118.5pt; display: grid; grid-template-columns: repeat(3, 177pt); gap: 10.5pt; align-items: start; }
    .cobertura { padding: 5.3pt 0; display: flex; border-bottom: 0.75pt solid var(--linea); font-size: 10pt; line-height: 12.75pt; color: var(--azul-titulo); }
    .cobertura b { flex: none; width: 22.5pt; color: var(--naranja); }
    .bodega { top: 666pt; height: 39pt; padding: 0 12pt; display: flex; align-items: center; background: var(--azul); border-radius: 9pt; color: #fff; font-size: 8pt; line-height: 9.75pt; }
    .bodega b:first-child { color: var(--naranja-claro); }
    .nota { display: flex; align-items: center; border-radius: 12pt; overflow: hidden; }
    .nota h4 { flex: none; align-self: stretch; display: flex; align-items: center; justify-content: center; background: var(--naranja); border-radius: 12pt; color: #fff; }
    .p6 .nota { top: 711pt; height: 70.5pt; background: #fff; color: var(--azul-titulo); font-size: 8pt; line-height: 10.5pt; }
    .p6 .nota h4 { width: 82.5pt; font-size: 16.5pt; }
    .p6 .nota p { padding: 0 10pt 0 12pt; }

    /* PAGINA 7: DEDUCIBLES */
    .p7 { color: var(--azul-titulo); }
    .deducibles { top: 115pt; }
    .p7 h3 { font-size: 16.25pt; line-height: 20pt; }
    .p7 .subtitulo { margin: 3pt 0 4pt; font-size: 9.25pt; line-height: 12pt; color: var(--gris-claro); }
    .deducible { height: 37.5pt; display: flex; align-items: center; gap: 12pt; font-size: 9pt; line-height: 12pt; }
    .deducible .circulo { width: 33pt; height: 33pt; color: #fff; font-size: 10pt; font-weight: 700; }
    .deducible .circulo.destacado { background: var(--naranja); }
    .deducible p { flex: 1; height: 100%; display: flex; align-items: center; border-bottom: 0.75pt solid var(--linea); }
    .aviso { padding: 6pt 15pt; border-radius: 12pt; font-size: 8.5pt; line-height: 11.25pt; }
    .aviso.azul { margin-top: 9pt; background: var(--azul); color: #fff; }
    .aviso.azul b { color: var(--naranja-claro); }
    .aviso.durazno { margin-top: 6pt; background: var(--durazno); }
    .aviso.durazno b { color: var(--naranja); }
    .sensibles { margin-top: 7.5pt; display: flex; background: var(--celeste); border-radius: 12pt; overflow: hidden; font-size: 7pt; line-height: 9pt; }
    .sensibles h4 { flex: none; width: 87pt; display: flex; align-items: center; justify-content: center; text-align: center; background: #f4c9ae; border-radius: 12pt; font-size: 8.5pt; line-height: 9.75pt; }
    .sensibles ul { padding: 5.25pt 12pt; list-style: none; }
    .p7 h3.estandar { margin-top: 12pt; font-size: 13pt; line-height: 16pt; }
    .p7 h3.estandar::after { content: ''; display: block; width: 195pt; margin-top: 7pt; border-top: 1.5pt solid var(--naranja); }
    .estandar-texto { margin-top: 5pt; font-size: 8.5pt; line-height: 11.25pt; color: var(--gris); }
    .estandar-lista { margin-top: 10.5pt; padding-left: 14.4pt; font-size: 8.5pt; line-height: 11.25pt; }

    /* PAGINA 8: MONITOREO SATELITAL */
    .p8 { color: var(--azul-titulo); }
    .p8 h3 { top: 117pt; height: 32.25pt; font-size: 19.5pt; line-height: 26pt; border-bottom: 1.5pt solid var(--naranja); }
    .cifras { top: 160.5pt; height: 58.5pt; display: grid; grid-template-columns: repeat(3, 174pt); gap: 15pt; }
    .cifras div { padding: 8pt 10.5pt 0; background: var(--celeste); border-radius: 12pt; font-size: 7pt; line-height: 8.25pt; }
    .cifras strong { display: block; font-size: 22.5pt; line-height: 26.5pt; color: var(--naranja); }
    .monitoreo { top: 233pt; height: 346pt; display: flex; flex-direction: column; justify-content: space-between; font-size: 9.5pt; line-height: 13.5pt; }
    .p8 .nota { top: 592.5pt; height: 75pt; background: var(--azul); color: #fff; font-size: 7.25pt; line-height: 9.75pt; }
    .p8 .nota h4 { width: 72pt; font-size: 15pt; }
    .p8 .nota p { padding: 0 12pt; }
    .ventajas { top: 684pt; padding-top: 7.5pt; border-top: 0.75pt solid var(--linea); display: grid; grid-template-columns: repeat(4, 1fr); font-size: 10pt; line-height: 13pt; font-weight: 700; text-align: center; white-space: nowrap; }
    .ventajas .circulo { margin: 0 auto 2pt; }

    /* PAGINA 9: GARANTIAS. EL ESPACIO SOBRANTE SE REPARTE ENTRE LAS TARJETAS, ASI NINGUN TEXTO SE SALE DE SU RECUADRO */
    .columna { position: absolute; top: 115.5pt; width: 270pt; height: 658.5pt; display: flex; flex-direction: column; gap: 6pt; }
    .columna.izquierda { left: 30pt; }
    .columna.derecha { left: 312pt; }
    .garantia { flex: 1 0 auto; padding: 7.5pt 10.5pt; background: var(--celeste); border-radius: 12pt; }
    .garantia-titulo { display: flex; align-items: center; gap: 7.5pt; margin-bottom: 4pt; }
    .garantia-titulo h4 { font-size: 9pt; line-height: 12pt; color: var(--azul-titulo); white-space: nowrap; }
    .garantia-texto { font-size: 7.75pt; line-height: 10.5pt; }
    .garantia-texto b:not(.naranja) { color: var(--azul-titulo); }
    .garantia-texto .naranja { display: block; }
    .garantia-texto ul { padding-left: 13.2pt; }
    .garantia.destacada { background: var(--azul); }
    .garantia.destacada h4, .garantia.destacada .garantia-texto, .garantia.destacada .garantia-texto b { color: #fff; }
    .custodia { padding: 6pt 10.5pt; background: var(--durazno); border-radius: 12pt; font-size: 7.75pt; line-height: 10.5pt; }
    .custodia b { color: var(--azul-titulo); }

    /* PAGINA 10: CONTENEDORES */
    .p10 .titulo h1 { font-size: 25.5pt; }
    .p10 .titulo h2 { margin: 0; font-size: 15pt; font-weight: 700; }
    .contenedores { top: 118.5pt; display: grid; grid-template-columns: 73.5pt 73.5pt 96pt 88.5pt 81pt 1fr; grid-template-rows: 36pt repeat(3, 57pt); gap: 1.5pt; }
    .celda { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; background: #fff; color: var(--azul-titulo); font-size: 8.5pt; font-weight: 700; }
    .celda.columna-titulo { background: var(--azul); color: #fff; font-size: 7.25pt; line-height: 9pt; }
    .celda.columna-titulo small { font-size: 6.5pt; font-weight: 400; }
    .celda.completa { grid-row: 2 / span 3; }
    .celda.monto { color: var(--naranja); font-size: 10pt; }
    .celda.celeste { background: var(--celeste); }
    .celda.deducible-contenedor { grid-column: 6; align-items: flex-start; padding: 0 3pt; text-align: left; font-size: 7pt; line-height: 9pt; font-weight: 400; color: var(--azul-texto); }
    .deducible-contenedor b { font-size: 7.25pt; color: var(--azul-titulo); }
    .p10 .barra { top: 382.5pt; height: 25.5pt; font-size: 10pt; }
    .riesgos-contenedor { top: 418.5pt; }
    .riesgo-contenedor { height: 57pt; padding: 0 6pt; display: flex; align-items: center; gap: 15pt; border-bottom: 0.75pt solid var(--linea); font-size: 10pt; line-height: 12.75pt; color: var(--azul-titulo); }
    .riesgo-contenedor:last-child { border-bottom: none; }

    /* PAGINA 11: CONTRAPORTADA. LA FRANJA CUBRE EL "COMENCEMOS HOY" QUE VIENE IMPRESO EN LA IMAGEN */
    .p11 { color: #fff; }
    .contraportada { position: absolute; inset: 0; width: 612pt; height: 792pt; }
    .contraportada-franja { position: absolute; left: 154.5pt; top: 663pt; width: 457.5pt; height: 129pt; background: #023872; }
    .comencemos { position: absolute; left: 163.5pt; top: 688pt; width: 180pt; font-size: 8pt; line-height: 10.5pt; color: #cfdcf0; }
    .comencemos h3 { font-size: 16pt; line-height: 20pt; color: #fff; white-space: nowrap; }
    .comencemos h4 { margin-bottom: 1pt; font-size: 12pt; line-height: 16pt; color: var(--naranja-claro); }
    .contacto { position: absolute; left: 352.5pt; top: 661pt; width: 250pt; }
    .contacto h3 { margin: 0 0 6pt 12pt; font-size: 11.25pt; line-height: 16pt; color: var(--naranja-claro); }
    .contacto::before { content: ''; position: absolute; left: 0; top: 14pt; height: 97.5pt; border-left: 0.75pt solid #5a7fb5; }
    .dato { margin: 0 0 6pt 12pt; display: flex; font-size: 8pt; line-height: 10.5pt; color: #cfdcf0; }
    .dato i { flex: none; width: 16.5pt; height: 10.5pt; display: flex; align-items: center; color: var(--naranja-claro); }
    .dato i svg { margin: 0 auto 0 0; }
    .dato b { color: #fff; }
    .dato b.sitio { color: var(--naranja-claro); font-size: 8.5pt; }
`;

export function plantillaCotizacionIntegral(
  datos: DatosCotizacionIntegral,
  recursos: RecursosCotizacionIntegral,
): string {
  const { logo } = recursos;
  const { seco, refrigerado, isotanque } = datos.contenedores;

  //EL NOMBRE ADMITE HASTA 105 CARACTERES: LOS LARGOS SE REDUCEN PARA QUE QUEPAN ARRIBA DE LA LINEA
  const tamanioCliente =
    datos.cliente.length > 80
      ? 'muy-largo'
      : datos.cliente.length > 60
        ? 'largo'
        : '';

  //NUMERO CON EL QUE EMPIEZA CADA COLUMNA DE COBERTURAS
  const inicioColumna = (columna: number): number =>
    COBERTURAS.slice(0, columna).reduce(
      (total, lista) => total + lista.length,
      1,
    );

  return `
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">
            <title>Cotización Integral ${escaparHtml(datos.folio)}</title>
            <style>${estilos(recursos)}</style>
        </head>
        <body>
            <section class="pagina p1">
                <div class="cliente ${tamanioCliente}">${escaparHtml(datos.cliente)}</div>
                <div class="folio">
                    <b>Folio</b> ${escaparHtml(datos.folio)}<br>
                    <b>Fecha</b> ${escaparHtml(datos.fecha)}
                </div>
                <div class="logo"><img src="${logo}" alt="SAC Seguros y Asesoría al Comercio"></div>
                <h1>Propuesta<br><span>Integral</span></h1>
                <h2>de Seguro de Transportes</h2>
                <img class="portada" src="${recursos.portada}" alt="">
                <div class="portada-linea"></div>
                <div class="lema">
                    ${circulo('escudo', 72, 30, 'naranja-en-blanco')}
                    <p><span>Te ayudamos a convertir el seguro de transporte de un trámite administrativo en una herramienta
                    <b>para proteger la continuidad de tu negocio.</b></span></p>
                </div>
            </section>

            <section class="pagina p2">
                ${encabezado(logo, '<h1>¿Quiénes somos?</h1>')}
                <img class="experiencia-foto" src="${recursos.quienesSomos}" alt="">
                <div class="experiencia"><strong>15</strong>años de<br>experiencia</div>
                <div class="bloque propuestas">
                    <div class="propuesta">
                        ${circulo('escudo', 36, 15)}
                        <h3><b>Te ayudamos a proteger tus mercancias en tránsito</b> sin convertir el seguro en otro problema para tu operación.</h3>
                        <p>Pasa de "espero que mi carga esté bien asegurada" a tener claridad sobre cobertura, requisitos y medidas de seguridad antes de iniciar el viaje.</p>
                    </div>
                    <div class="propuesta">
                        ${circulo('diamante', 36, 13.5)}
                        <h3><b>Te ayudamos a mover mercancías de alto valor</b> con mayor tranquilidad, aún cuando tengas múltiples embarques y proveedores.</h3>
                        <p>Pasa de preocuparte por si tu proveedor responderá a tener un equipo especializado que te acompañe antes, durante y después de un siniestro.</p>
                    </div>
                </div>
                <div class="pie">
                    ${circulo('equipo', 66, 28.5, 'naranja-en-blanco')}
                    <p><span>Más que una póliza, te ayudamos a proteger lo que mueve tu negocio para que un incidente en tránsito <b>no te encuentre sin preparación.</b></span></p>
                </div>
            </section>

            <section class="pagina p3">
                ${encabezado(logo, '<h1>Nuestro equipo</h1>')}
                <img class="equipo-foto" src="${recursos.equipo}" alt="">
                <div class="especialistas"><strong>+100</strong>especialistas trabajando para ti</div>
                <div class="bloque equipos">
                    ${EQUIPOS.map((equipo) => `<div>${circulo(equipo.icono, 63, 28.5)}${equipo.nombre}</div>`).join('')}
                </div>
                <div class="pie">
                    ${circulo('escudo', 63, 30, 'naranja-en-blanco')}
                    <p><span>Estructura enfocada en brindarte un servicio <b>ágil, confiable y con respaldo humano</b></span></p>
                </div>
            </section>

            <section class="pagina p4">
                ${encabezado(logo, '<h1>Diagnóstico de riesgos</h1><h2>de su operación</h2>')}
                <p class="introduccion">
                    En toda operación logística existen riesgos que pueden impactar la continuidad de su negocio. Identificarlos es
                    <b>el primer paso para proteger lo que más importa.</b>
                </p>
                <img class="riesgos-camion" src="${recursos.riesgosCamion}" alt="">
                <div class="riesgos" style="left: 30pt;">
                    <h3>1. Riesgos en transporte</h3>
                    ${RIESGOS_TRANSPORTE.map((riesgo) => `<div class="riesgo">${circulo(riesgo.icono, 31.5, 14.5)}<p><span>${riesgo.texto}</span></p></div>`).join('')}
                </div>
                <div class="riesgos impacto" style="left: 312pt;">
                    <h3>2. Impacto potencial para la operación</h3>
                    ${IMPACTO_OPERACION.map(
                      (impacto) =>
                        `<div class="riesgo">${
                          impacto.icono
                            ? circulo(
                                impacto.icono,
                                31.5,
                                impacto.icono === 'cadena' ? 16.5 : 12.5,
                                'blanco-en-naranja',
                              )
                            : '<span class="circulo blanco-en-naranja" style="width: 31.5pt; height: 31.5pt;">$</span>'
                        }<p><span>${impacto.texto}</span></p></div>`,
                    ).join('')}
                    <img src="${recursos.riesgosBarco}" alt="">
                </div>
                <div class="bloque soluciones">
                    ${circulo('escudo', 60, 30, 'naranja-en-blanco')}
                    <p>Identificamos los riesgos que pueden afectar tu operación para diseñar <b>soluciones de protección a la medida</b> de tus necesidades.</p>
                </div>
            </section>

            <section class="pagina p5">
                ${encabezado(logo, '<h1>Propuesta comercial</h1><h2>Seguro de transporte de carga</h2>')}
                <div class="condiciones">
                    ${CONDICIONES.map((condicion) => `<div class="condicion">${circulo(condicion.icono, 34.5, 13.75)}<div><h4>${condicion.titulo}</h4>${condicion.texto}</div></div>`).join('')}
                </div>
                <div class="cuota">${tarjetaCuota(datos.cuota)}</div>
                <div class="bloque barra">BIENES CUBIERTOS</div>
                <p class="bloque bienes-texto">Todo tipo de mercancías y bienes, incluyendo contenedores metálicos secos y refrigerados como pero no limitados a:</p>
                <div class="bloque bienes">${BIENES_CUBIERTOS.map((bien) => `<div>${bien}</div>`).join('')}</div>
                <p class="bloque bienes-excepto">Excepto los específicos como bienes excluidos.</p>
            </section>

            <section class="pagina p6">
                ${encabezado(logo, '<h1>Coberturas</h1>')}
                <div class="bloque coberturas">
                    ${COBERTURAS.map(
                      (lista, columna) =>
                        `<div>${lista
                          .map(
                            (cobertura, i) =>
                              `<div class="cobertura"><b>${inicioColumna(columna) + i}.</b><span>${cobertura}</span></div>`,
                          )
                          .join('')}</div>`,
                    ).join('')}
                </div>
                <div class="bloque bodega">
                    <p>
                        <b>Bodega Privada/Cruce Fronterizo</b><br>
                        <b>Riesgos:</b> Solo incendio, rayo, explosión y/o robo con violencia.<br>
                        <b>Sin desconsolidación:</b> Salvo traspaleo logístico indispensable (ej. caja por contenedor).
                    </p>
                </div>
                <div class="bloque nota">
                    <h4>Nota</h4>
                    <p>
                        Para toda la mercancía nueva y que se asegure desde la recolección en origen en bodega de proveedor aplica una
                        cobertura amplia, con las más de 50 coberturas antes mencionadas.<br>
                        Para los bienes usados, reconstruidos, devoluciones, así como los bienes que no sean cubiertos desde su origen
                        inicial (continuidad de viaje) aplica como cobertura en <b>Continuidad de Tránsito</b> y solamente tendrán las
                        coberturas de <b>Riesgos Ordinarios de Tránsito (R.O.T.), robo total, huelgas y alborotos populares, bodega a
                        bodega y maniobras de carga y descarga.</b>
                    </p>
                </div>
            </section>

            <section class="pagina p7">
                ${encabezado(logo, '<h1>Deducibles</h1>')}
                <div class="bloque deducibles">
                    <h3>S.V.T.E.: Sobre el Valor Total del Embarque</h3>
                    <p class="subtitulo">Términos y condiciones del Servicio de Asesoría para la contratación de seguro de transporte de carga.</p>
                    ${DEDUCIBLES.map(
                      ({ porcentaje, texto, destacado }) => `
                        <div class="deducible">
                            <span class="circulo ${destacado ? 'destacado' : ''}">${porcentaje}</span>
                            <p><span><b>${porcentaje} S.V.T.E.</b> ${texto}</span></p>
                        </div>`,
                    ).join('')}

                    <div class="aviso azul">
                        <b>Nota:</b> En caso de siniestro procedente, donde existan más de 3 subcontrataciones de transportista, se
                        aplicará un recargo del 100% del deducible aplicable. Se aclara y queda acordado que los deducibles aplicarán
                        camión por camión, furgón por furgón y contenedor por contenedor.<br>
                        En los casos del deducible de 15% (Estándar de robo) aplicará un mínimo de 450 USD
                    </div>
                    <div class="aviso durazno">
                        <b>Excluido:</b> Quedan excluidos los daños preexistentes, así como la mala estiba y/o flejado y/o sujeción de
                        los bienes asegurados al medio de transporte sin ocurrencia directa de algún R.O.T.
                    </div>
                    <div class="sensibles">
                        <h4>Bienes Sensibles<br>a Robo</h4>
                        <ul>${BIENES_SENSIBLES_ROBO.map((bien) => `<li>${bien}</li>`).join('')}</ul>
                    </div>

                    <h3 class="estandar">Mercancías con deducible estándar de 15%</h3>
                    <p class="estandar-texto">
                        El deducible 0% aplicará siempre que el bien a asegurar no sea mencionado en el siguiente listado y/o se
                        encuentre en el listado de bienes excluidos:
                    </p>
                    <ul class="estandar-lista">${MERCANCIAS_DEDUCIBLE_15.map((mercancia) => `<li>${mercancia}</li>`).join('')}</ul>
                </div>
            </section>

            <section class="pagina p8">
                ${encabezado(logo, '<h1>Garantías de cobertura</h1><h2>Medidas de seguridad obligatorias</h2>')}
                <h3 class="bloque">Monitoreo Satelital</h3>
                <div class="bloque cifras">
                    ${CIFRAS_MONITOREO.map(({ cifra, texto }) => `<div><strong>${cifra}</strong>${texto}</div>`).join('')}
                </div>
                <div class="bloque monitoreo">${MONITOREO_SATELITAL.map((texto) => `<p>${texto}</p>`).join('')}</div>
                <div class="bloque nota">
                    <h4>Nota</h4>
                    <p>
                        Es condición indispensable para la presente cobertura que se deberá cumplir con las siguientes medidas de
                        prevención con el objeto de evitar o minimizar las posibles pérdidas y/o daños en su carga y está de acuerdo en
                        que se duplica el deducible por parte de la presente en el momento en que el asegurado o a quien quiera que
                        éste contrate falte a cualquiera de ellas. Se aclara que, en caso de siniestro, si la garantía de cobertura no
                        tiene relación directa con el siniestro, dicha garantía no tendrá efecto.
                    </p>
                </div>
                <div class="bloque ventajas">
                    ${VENTAJAS.map((ventaja) => `<div>${circulo(ventaja.icono, 34.5, 15, ventaja.naranja ? '' : 'blanco')}${ventaja.texto}</div>`).join('')}
                </div>
            </section>

            <section class="pagina p9">
                ${encabezado(logo, '<h1>Garantías de cobertura</h1><h2>Medidas de seguridad obligatorias</h2>')}
                <div class="columna izquierda">${GARANTIAS_IZQUIERDA.map(tarjetaGarantia).join('')}</div>
                <div class="columna derecha">
                    ${GARANTIAS_DERECHA.map(tarjetaGarantia).join('')}
                    <div class="custodia"><b>*CUSTODIA SATELITAL:</b> Servicio proporcionado a través de Assist Cargo por tan solo <b>$300 + IVA</b></div>
                </div>
            </section>

            <section class="pagina p10">
                ${encabezado(logo, '<h2>Cotización</h2><h1>Seguro de contenedores</h1>')}
                <div class="bloque contenedores">
                    <div class="celda columna-titulo">MERCANCÍA</div>
                    <div class="celda columna-titulo">ORIGEN /<br>DESTINO</div>
                    <div class="celda columna-titulo">TIPO DE CONTENEDOR</div>
                    <div class="celda columna-titulo">SUMA ASEGURADA<br>(USD)</div>
                    <div class="celda columna-titulo">COSTO (MXN)<small>*Precios más IVA</small></div>
                    <div class="celda columna-titulo">DEDUCIBLES<small>*Mínimo de 200 USD</small></div>
                    <div class="celda completa">Contenedores</div>
                    <div class="celda completa">Nacional</div>
                    ${filaContenedor('Secos', seco, 'celeste')}
                    <div class="celda completa deducible-contenedor">
                        <b>10% en caso de robo y/o asalto, 5% para los demás riesgos cubiertos.</b>
                        <span>Pérdida total: valor comercial - depreciación.</span>
                        <span>Pérdida parcial: según presupuesto de reparación.</span>
                    </div>
                    ${filaContenedor('Refrigerados', refrigerado)}
                    ${filaContenedor('Isotanques', isotanque, 'celeste')}
                </div>
                <div class="bloque barra">RIESGOS CUBIERTOS</div>
                <div class="bloque riesgos-contenedor">
                    ${RIESGOS_CONTENEDOR.map((riesgo) => `<div class="riesgo-contenedor">${circulo(riesgo.icono, 36, 15, riesgo.exclusion ? 'rojo-en-celeste' : 'naranja-en-celeste')}<p>${riesgo.texto}</p></div>`).join('')}
                </div>
            </section>

            <section class="pagina p11">
                <img class="contraportada" src="${recursos.contraportada}" alt="">
                <div class="contraportada-franja"></div>
                <div class="comencemos">
                    <h3>¡Comencemos hoy!</h3>
                    <h4>Cuenta con nosotros.</h4>
                    Representación en toda la República Mexicana
                </div>
                <div class="contacto">
                    <h3>Contáctanos</h3>
                    ${CONTACTO.map((dato) => `<div class="dato"><i>${icono(dato.icono, 8.75)}</i><span>${dato.texto}</span></div>`).join('')}
                </div>
            </section>
        </body>
        </html>
    `;
}
