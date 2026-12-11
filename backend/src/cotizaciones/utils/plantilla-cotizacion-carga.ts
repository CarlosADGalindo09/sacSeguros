//PLANTILLA HTML DE LA COTIZACION DE CARGA (5 PAGINAS TAMAÑO CARTA). REPRODUCE EL DISEÑO DE CANVA:
//TODAS LAS MEDIDAS ESTAN EN pt (CARTA = 612 x 792 pt) PARA QUE COINCIDAN CON LAS DEL PDF ORIGINAL.
//LOS TEXTOS DE COBERTURAS, DEDUCIBLES Y GARANTIAS SE EDITAN AQUI, YA NO EN IMAGENES

//DATOS VARIABLES DE LA PAGINA 1. LOS MONTOS Y LA FECHA LLEGAN YA FORMATEADOS
export interface DatosCotizacionCarga {
    folio: string;
    fecha: string;
    beneficiario: string;
    mercancia: string;
    transporte: string;
    moneda: string;
    valorMercancia: string;
    estadoMercancia: string;
    //null = NO MOSTRAR LA CUOTA
    cuota: string | null;
    sobredimensionada: string;
    subtotal: string;
    iva: string;
    total: string;
}

export const ICONOS_CARGA = [
    'ubicacion', 'telefono', 'whatsapp', 'correo', 'checklist',
    'radiocomunicacion', 'pernocta', 'terrestre', 'sellos', 'operacion',
    'rutas', 'refrigerados', 'maritimo', 'custodia-satelital', 'custodia-armada',
] as const;

export type IconoCarga = typeof ICONOS_CARGA[number];

//RECURSOS EN BASE64 (data:...) PARA QUE PUPPETEER NO DEPENDA DE ACCESO HTTP NI DE FUENTES INSTALADAS EN EL SERVIDOR
export interface RecursosCotizacionCarga {
    logo: string;
    qr: string;
    fuenteRegular: string;
    fuenteBold: string;
    iconos: Record<IconoCarga, string>;
}

//COSTO MINIMO DEL SEGURO DE CARGA (SIN IVA). SE IMPRIME EN LA COTIZACION DE CARGA Y EN LA INTEGRAL
export const COSTO_MINIMO_POLIZA = '$990.00';

const COBERTURAS = [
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
    'Equipo crítico',
    'Estadía en recintos no fiscales hasta por 72 hrs.',
    'Cláusula de reemplazo del instituto',
    'Disturbios laborales, botines o desórdenes civiles',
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
];

const DEDUCIBLES = [
    '<b>0% S.V.T.E.</b> Tránsitos internacionales marítimos y aéreos.',
    '<b>0% S.V.T.E.</b> Robo cualquier modalidad, volcadura y fallas en el sistema de refrigeración<br>(validar commodities y sublímites que aplican), mercancía general hasta usd $1,000,000.00',
    '<b>0% S.V.T.E.</b> Pescados y Mariscos/Alimentos frescos y/o Perecederos <b>hasta usd $500,000.00</b>',
    '<b>0% S.V.T.E.</b> para los demás riesgos cubiertos.',
    '<b>0% S.V.T.E.</b> al momento de ocurrencia del siniestro para toda y cada pérdida ocasionada por el riesgo de <b>fallas en el sistema de refrigeración</b>. <span class="rojo">Deducible temporal de 12 horas de interrupción continua en el Thermoking.</span>',
    '<b>15% S.V.T.E.</b> Mercancia sensible a robo a partir de USD$200,001.00',
];

const MERCANCIAS_DEDUCIBLE_15 = [
    '<b>Cobre</b> (en cualquier presentación)',
    '<b>Farmacéuticos</b>',
    '<b>Equipos electrónicos de consumo</b>, enunciando pero no limitando como: <b>Equipos de cómputo</b>, laptops, desktops, tabletas electrónicas, televisores y/o pantallas, equipos de audio y/o video, cámaras fotográficas, videojuegos, consolas, ya sean los items en mención, sus refacciones y/o sus accesorios.',
    '<b>Vehículos automotores</b>, en cualquier medio de transporte',
];

const BIENES_SENSIBLES_ROBO = [
    'Abarrotes, vinos y licores',
    'Acero y Aluminio (cualquier presentación)',
    'Electrodomésticos/Línea blanca y (refacciones/accesorios)',
    'Material de construcción',
    'Moda/Fashión: textiles (ropa, telas, tejidos, tapetes, alfombras, hilos, hilazas, listones, estambres), gorras/sombreros, calzado, bolsos/carteras y lentes/gafas y (accesorios)',
];

const MONITOREO_SATELITAL = [
    `<b>Monitoreo del GPS de la unidad transportadora</b> (tractocamión): Puede ser llevado a cabo por <b>el mismo
    Solicitante y/o Beneficiario</b> o en su defecto por una <b>empresa especializada en este servicio</b>,
    cualquiera de las opciones mencionadas que cuente con una Central de Seguridad para Monitoreo con operatividad
    <b>24/7</b> y aplica para todos y cada uno de los embarques que queden asegurados y que circulen en modalidad
    terrestre desde su salida a ruta hasta su destino final, ya sean con unidades transportadoras (tractocamión de
    arrastre) propias y/o de terceros, sin importar cuales son los bienes asegurados y cual es el valor de los mismos,
    dichas unidades deberán contar con la instalación de un dispositivo de geoposicionamiento satelital (GPS) operativo
    y funcional durante todo el trayecto.`,
    `<b>Este GPS</b> además, <b>debe ser Monitoreado Satelitalmente y de manera activa (constante)</b> con el propósito
    de asegurarse de que dicho dispositivo <b>esté reportando al menos cada 15 minutos</b> el posicionamiento de latitud
    y longitud del embarque, con el objetivo de que en caso de una incidencia (parada o desviación de ruta no programada
    o autorizadas, o falta de localización del operador) el monitorista que está ejecutando dicho monitoreo active un
    Protocolo de Reacción en el cual se incluya hacer un <b>aviso INMEDIATO</b> a las autoridades correspondientes y en
    caso de ser un tránsito terrestre mexicano, hacer el <b>reporte ante el 911</b>.`,
    `Asi mismo la empresa encargada de esta actividad debe contemplar dentro del Monitoreo Satelital que se lleve a cabo
    el registro o bitácora del posicionamiento de la unidad sobre la ruta programada. Esta bitácora debe contemplar un
    listado que enuncie un registro al menos en cada 15 minutos en donde se muestre la hora con minutos y las coordenadas
    de latitud y longitud conforme la unidad se va posicionando en la ruta. Dicha bitácora debe contener los datos
    completos de la empresa que llevó a cabo el servicio de monitoreo, la fecha y hora en la que comenzó dicho servicio,
    las placas y el número económico de la unidad transportista que fue objeto del servicio de Monitoreo Satelital.`,
];

interface Garantia {
    icono: IconoCarga;
    titulo: string;
    texto: string;
    destacada?: boolean;
}

const GARANTIAS_IZQUIERDA: Garantia[] = [
    {
        icono: 'radiocomunicacion',
        titulo: 'EQUIPO DE RADIOCOMUNICACIÓN',
        texto: `Los conductores deberán utilizar <b>equipos de radiocomunicación y/o teléfonos celulares para mantener
            contacto constante</b> con la central de rastreo y monitoreo, y aviso inmediato en caso de cualquier contingencia.`,
    },
    {
        icono: 'pernocta',
        titulo: 'PERNOCTA (Parada de descanso)',
        texto: `Deberá realizarse en lugares debidamente cerrados.
            <div class="subtitulo-garantia">Requisitos Patios y Bodegas de Terceros (Incluye Cruce Fronterizo)</div>
            <ul>
                <li>Vigilancia física 24 horas.</li>
                <li>Control de acceso vehicular y peatonal con guardias capacitados.</li>
                <li>CCTV digital con respaldo mínimo de 30 dias.</li>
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
        icono: 'terrestre',
        titulo: 'TERRESTRE',
        texto: `Para cualquier transporte terrestre, el Solicitante y/o el Beneficiario garantizará el uso de caminos de cuota
            cuando estén disponibles, no sobrepasar el límite de capacidad de carga y/o dimensiones máximas especificadas para
            el camión y/o el contenedor (establecidas por la S.C.T. y/o autoridad equivalente en el extranjero). Bienes tapados
            con lonas en vehículos abiertos.`,
    },
    {
        icono: 'sellos',
        titulo: 'SELLOS',
        texto: `Cajas, contenedores y tráileres deberán estar cerrados con sellos de seguridad, candados de acero o naval locks.
            (Nota: se recomienda tomar una fotografía del sello o condado previo a su salida a ruta).`,
    },
];

const GARANTIAS_DERECHA: Garantia[] = [
    {
        icono: 'rutas',
        titulo: 'RUTAS',
        texto: `Programadas con control de tiempos sin permitir paradas por personales. Única y exclusivamente quedarán
            autorizadas las paradas en ruta de embarques terrestres en los siguientes casos y/o supuestos: En caso de que la
            ruta empleada en el transporte requiera realizar paradas por reabastecimiento de combustible, necesidades
            fisiológicas del chofer y/o alimentación, estas paradas deberán ser realizadas después de haber transcurrido los
            primeros 100 Km. desde el origen del embarque, cualquier otro tipo de parada ajena o no relacionada a la actividad
            comercial del Solicitante y/o Beneficiario está totalmente prohibida.`,
    },
    {
        icono: 'refrigerados',
        titulo: 'REFRIGERADOS',
        texto: `Para que surta efecto la cobertura a consecuencia de fallas en sistema de refrigeración, se deberán utilizar
            cajas refrigeradas con una antigüedad máxima de 15 años y cumplir con lo establecido en la Cláusula de Productos
            Refrigerados.`,
    },
    {
        icono: 'maritimo',
        titulo: 'MARÍTIMO',
        texto: `Para el transporte en buque, el Asegurado garantiza la transportación bajo cubierta a menos que la mercancía sea
            transportada dentro de contenedor cerrado en buque porta contenedores.`,
    },
    {
        icono: 'custodia-satelital',
        titulo: 'CUSTODIA SATELITAL*',
        texto: `<b>Custodia satelital</b> Para mercancía general con valor desde <b>$300,000&nbsp;USD</b><br>
            Para mercancías <b>sensibles a robo</b> con valor desde <b>$80,000&nbsp;USD</b><br>
            Para alimentos frescos, pescados, mariscos, <b>perecederos</b> con valor desde <b>$140,001&nbsp;USD</b>`,
    },
    {
        icono: 'custodia-armada',
        titulo: 'CUSTODIA SATELITAL + CUSTODIA ARMADA',
        texto: `Para las siguientes mercancías con valor <b>desde $150,000 USD:<br>•Farmacéuticos<br>•Cobre (en cualquier presentación)</b>`,
        destacada: true,
    },
    {
        icono: 'operacion',
        titulo: 'OPERACIÓN',
        texto: 'Prohibido descargar/recibir fuera de horario laboral (solo recepción y entrega programadas).',
    },
];

//EL NOMBRE Y LA MERCANCIA LOS CAPTURA EL USUARIO: SE ESCAPAN PARA QUE UN '<' O '&' NO ROMPA EL DOCUMENTO
export const escaparHtml = (valor: string): string => valor
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const campo = (etiqueta: string, valor: string): string => {
    //LOS CAMPOS ADMITEN HASTA 105 CARACTERES: LOS TEXTOS LARGOS SE REDUCEN PARA QUE QUEPAN EN LA TARJETA
    const tamanio = valor.length > 64 ? 'muy-largo' : valor.length > 34 ? 'largo' : '';
    return `<div class="tarjeta campo"><div class="etiqueta">${etiqueta}</div><div class="valor ${tamanio}">${escaparHtml(valor)}</div></div>`;
};

const encabezado = (logo: string, titulo: string, subtitulo = ''): string => `
    <div class="franja"></div>
    <div class="titulo">
        <h1>${titulo}</h1>
        ${subtitulo ? `<h2>${subtitulo}</h2>` : ''}
    </div>
    <img class="logo" src="${logo}" alt="SAC Seguros y Asesoría al Comercio">
    <div class="linea-encabezado"></div>`;

const piePagina = ({ iconos, qr }: RecursosCotizacionCarga): string => `
    <div class="pie">
        <div class="contacto">
            <h3>Contáctanos</h3>
            <div class="dato direccion"><img src="${iconos.ubicacion}" alt="">Av. Fiestas de Mayo S/N C.P. 28869<br>Manzanillo, Colima, México</div>
            <div class="dato"><img src="${iconos.telefono}" alt=""><b>Teléfono fijo:</b> 314 114 1622</div>
            <div class="dato"><img src="${iconos.whatsapp}" alt=""><b>Celulares:</b> 314 141 8113 / 55 6296 6712</div>
            <div class="dato"><img src="${iconos.correo}" alt=""><b>Correo:</b> info@sacseguros.com.mx</div>
        </div>
        <div class="representacion">Representación en<br>toda la República<br>Mexicana</div>
        <div class="sitio">sacseguros.com.mx</div>
        <img class="qr" src="${qr}" alt="WhatsApp SAC Seguros">
    </div>`;

const tarjetaGarantia = (garantia: Garantia, recursos: RecursosCotizacionCarga): string => `
    <div class="tarjeta garantia ${garantia.destacada ? 'destacada' : ''}">
        <div class="garantia-titulo"><img src="${recursos.iconos[garantia.icono]}" alt=""><h4>${garantia.titulo}</h4></div>
        <div class="garantia-texto">${garantia.texto}</div>
    </div>`;

const estilos = ({ fuenteRegular, fuenteBold }: RecursosCotizacionCarga): string => `
    @font-face { font-family: 'Poppins'; font-weight: 400; src: url('${fuenteRegular}') format('truetype'); }
    @font-face { font-family: 'Poppins'; font-weight: 700; src: url('${fuenteBold}') format('truetype'); }

    @page { size: 612pt 792pt; margin: 0; }

    :root {
        --azul: #0e4e8c;
        --naranja: #ff751f;
        --celeste: #eff6fb;
        --gris-nota: #f8f8f8;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
        font-family: 'Poppins', Arial, Helvetica, sans-serif;
        background: #fff;
        color: #3a3a3a;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
    }

    .pagina { position: relative; width: 612pt; height: 792pt; overflow: hidden; break-after: page; }
    .pagina:last-child { break-after: auto; }
    .bloque { position: absolute; left: 30pt; width: 552pt; }

    /* ENCABEZADO: --linea = POSICION DE LA LINEA AZUL EN CADA PAGINA */
    .franja { position: absolute; inset: 0 0 auto 0; height: 9pt; background: var(--azul); }
    .linea-encabezado { position: absolute; left: 30pt; top: var(--linea); width: 552pt; height: 6pt; background: var(--azul); }
    .titulo { position: absolute; left: 30pt; top: var(--titulo); }
    .titulo h1 { font-size: 21pt; line-height: 30pt; color: var(--azul); }
    .titulo h2 { font-size: 11.25pt; line-height: 16pt; color: var(--naranja); }
    .logo { position: absolute; right: 30pt; top: var(--logo); width: 101pt; }

    /* TARJETA CELESTE CON BORDE NARANJA */
    .tarjeta { position: relative; background: var(--celeste); border-radius: 0 6pt 6pt 0; padding-left: 10pt; }
    .tarjeta::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 3pt; background: var(--naranja); }

    .nota { background: var(--gris-nota); border: 0.75pt solid var(--naranja); border-radius: 6pt; text-align: justify; color: #444; }

    /* PIE: --pie = POSICION DE LA LINEA SUPERIOR EN CADA PAGINA */
    .pie { position: absolute; left: 30pt; top: var(--pie); width: 552pt; height: 92pt; border-top: 0.75pt solid var(--azul); font-size: 7.9pt; line-height: 11.2pt; }
    .contacto { position: absolute; left: 14pt; top: 8pt; color: #3a4a5c; }
    .contacto h3 { font-size: 10.5pt; line-height: 15pt; color: var(--azul); }
    .contacto b, .representacion { color: var(--azul); font-weight: 700; }
    .dato { position: relative; white-space: nowrap; }
    .dato img { position: absolute; left: -9pt; top: 50%; transform: translate(-50%, -50%); max-width: 10pt; max-height: 12pt; }
    .direccion { line-height: 10pt; margin: 2pt 0 9pt; }
    .direccion img { top: 7pt; }
    .representacion { position: absolute; left: 229.5pt; top: 34.5pt; width: 104.25pt; height: 45pt; border: solid var(--naranja); border-width: 0 1.5pt; display: flex; align-items: center; justify-content: center; text-align: center; line-height: 9.8pt; }
    .sitio { position: absolute; left: 348pt; top: 34.5pt; height: 45pt; display: flex; align-items: center; font-size: 8.2pt; font-weight: 700; color: var(--naranja); }
    .qr { position: absolute; right: 15pt; top: 36pt; width: 53pt; height: 53pt; }

    /* PAGINA 1: COTIZACION */
    .p1 { --titulo: 26pt; --logo: 30pt; --linea: 114pt; --pie: 643.5pt; }
    .p1 .titulo h1 { font-size: 24pt; line-height: 33pt; }
    .p1 .titulo h2 { font-size: 12pt; line-height: 16pt; letter-spacing: 0.95pt; }
    .folio { top: 126pt; height: 27pt; padding: 0 12pt; display: flex; align-items: center; justify-content: space-between; background: var(--celeste); border-radius: 6pt; font-size: 8.6pt; color: #2b2b2b; }
    .folio b { color: var(--azul); }
    .descripcion { top: 164pt; font-size: 7.9pt; line-height: 11.2pt; color: #4d6480; text-align: justify; }
    .campos { top: 217.5pt; display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: 49.5pt; gap: 9pt; }
    .campo { padding: 6pt 12pt 0 14pt; overflow: hidden; }
    .etiqueta { font-size: 7.1pt; line-height: 10pt; font-weight: 700; color: var(--naranja); letter-spacing: 0.3pt; }
    .valor { margin-top: 6pt; font-size: 10.5pt; line-height: 14pt; font-weight: 700; color: var(--azul); overflow-wrap: anywhere; }
    .valor.largo { margin-top: 3pt; font-size: 9pt; line-height: 11.5pt; }
    .valor.muy-largo { margin-top: 2pt; font-size: 7.5pt; line-height: 9.5pt; }
    .costo-minimo { position: absolute; left: 30pt; top: 468pt; width: 225pt; height: 30pt; padding: 0 9pt; display: flex; align-items: center; border: 0.75pt solid #d9d9d9; border-radius: 6pt; font-size: 7.9pt; color: #666; }
    .totales { position: absolute; left: 297pt; top: 457.5pt; width: 285pt; height: 111pt; background: var(--azul); border-radius: 7.5pt; color: #fff; font-weight: 700; }
    .totales div { display: flex; align-items: center; justify-content: space-between; height: 28.5pt; padding: 0 15pt; font-size: 10.5pt; }
    .totales span:first-child { font-size: 9pt; letter-spacing: 0.4pt; }
    .totales div:first-child { margin-top: 4.5pt; }
    .totales .total { position: absolute; left: 0; right: 0; bottom: 4.5pt; height: 40.5pt; background: var(--naranja); border-radius: 7.5pt; font-size: 15pt; }
    .tipo-cambio { position: absolute; right: 30pt; top: 608pt; width: 275pt; font-size: 6.8pt; line-height: 8.4pt; text-align: right; color: #3a4a5c; }
    .aviso { top: 755pt; width: 425pt; font-size: 6.4pt; line-height: 7.9pt; color: var(--naranja); }

    /* PAGINA 2: COBERTURAS */
    .p2 { --titulo: 45pt; --logo: 16pt; --linea: 109.5pt; }
    .coberturas { top: 123.75pt; display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(18, 24.75pt); grid-auto-flow: column; gap: 3.75pt 12.75pt; }
    .cobertura { display: flex; align-items: center; padding: 0 4pt 0 9pt; font-size: 8.6pt; line-height: 10.2pt; }
    .cobertura.largo { font-size: 7.3pt; line-height: 8.2pt; }
    .cobertura b { color: var(--naranja); }
    .bodega { top: 648.75pt; height: 40.5pt; display: flex; align-items: center; font-size: 8.6pt; line-height: 10.6pt; }
    .bodega b { color: var(--azul); }
    .icono-nota { position: absolute; left: 30pt; top: 693.75pt; width: 87pt; height: 75pt; background: var(--naranja); border-radius: 6pt; display: flex; align-items: center; justify-content: center; }
    .icono-nota img { width: 45.3pt; }
    .p2 .nota { position: absolute; left: 123pt; top: 693.75pt; width: 459pt; height: 75pt; padding: 0 7.5pt; display: flex; align-items: center; font-size: 7.1pt; line-height: 9pt; color: #000; }

    /* PAGINA 3: DEDUCIBLES */
    .p3 { --titulo: 44pt; --logo: 11pt; --linea: 84pt; --pie: 695.5pt; }
    .p3 h3.seccion { font-size: 13.5pt; line-height: 19pt; color: var(--azul); }
    .p3 p { font-size: 8.5pt; line-height: 10.6pt; color: #565655; }
    .lista-tarjetas { margin-top: 6pt; display: flex; flex-direction: column; gap: 3.75pt; }
    .lista-tarjetas .tarjeta { padding: 3.3pt 8pt 3.3pt 10pt; font-size: 8.6pt; line-height: 10.6pt; }
    .rojo { color: #e02b2b; }
    .p3 .nota { margin: 7.5pt 0; padding: 4pt 8.5pt; font-size: 7.9pt; line-height: 9.8pt; }
    .sensibles { top: 541.5pt; height: 109.5pt; display: flex; border-radius: 7.5pt; overflow: hidden; background: var(--azul); color: #fff; }
    .sensibles h4 { width: 112.5pt; padding-left: 12pt; display: flex; align-items: center; background: var(--naranja); font-size: 11.25pt; line-height: 13.6pt; }
    .sensibles ul { flex: 1; padding: 0 15pt; list-style: none; display: flex; flex-direction: column; justify-content: center; font-size: 7.5pt; line-height: 9pt; }
    .sensibles li { padding: 4.5pt 0; }
    .sensibles li + li { border-top: 0.75pt solid #7fa3c8; }
    .lema { top: 667pt; text-align: center; font-weight: 700; color: var(--azul); font-size: 9.8pt; line-height: 13pt; }
    .lema small { display: block; font-size: 7.5pt; line-height: 10pt; }

    /* PAGINA 4: MONITOREO SATELITAL */
    .p4 { --titulo: 30pt; --logo: 30pt; --linea: 109.5pt; --pie: 689.6pt; }
    .barra { top: 127.5pt; height: 35.25pt; display: flex; align-items: center; padding-left: 14pt; background: var(--azul); border-radius: 6pt; color: #fff; font-size: 15pt; font-weight: 700; }
    .monitoreo { top: 172.5pt; height: 477pt; display: flex; flex-direction: column; gap: 7.5pt; }
    .monitoreo .tarjeta { flex: 1 0 auto; display: flex; align-items: center; padding: 8pt 10pt 8pt 14pt; font-size: 10.1pt; line-height: 13.5pt; color: #2b2b2b; }
    .monitoreo .tarjeta b { color: var(--azul); }
    .p4 .nota { margin-top: 5pt; padding: 9pt 10pt; font-size: 8.6pt; line-height: 11.2pt; }

    /* PAGINA 5: GARANTIAS */
    .p5 { --titulo: 27pt; --logo: 18pt; --linea: 97.5pt; --pie: 695.5pt; }
    .columna { position: absolute; top: 112.5pt; width: 268.5pt; height: 573pt; display: flex; flex-direction: column; gap: 6pt; }
    .columna.izquierda { left: 30pt; }
    .columna.derecha { left: 313.5pt; }
    /* EL ESPACIO SOBRANTE SE REPARTE ENTRE LAS TARJETAS, ASI NINGUN TEXTO SE SALE DE SU RECUADRO */
    .garantia { flex: 1 0 auto; padding: 7pt 10pt 6pt 10.5pt; }
    .garantia-titulo { display: flex; align-items: center; gap: 7.5pt; margin-bottom: 2pt; }
    .garantia-titulo img { width: 28.5pt; height: 28.5pt; background: #fff; border-radius: 50%; border: 0.75pt solid #d5e3f0; }
    .garantia-titulo h4 { font-size: 9.75pt; line-height: 13pt; color: var(--azul); }
    .garantia-texto { font-size: 7.1pt; line-height: 9pt; color: #2b2b2b; text-align: justify; }
    .garantia-texto b { color: var(--azul); }
    .garantia-texto ul { padding-left: 13pt; }
    .subtitulo-garantia { font-size: 7.5pt; font-weight: 700; color: var(--naranja); text-align: left; }
    .garantia.destacada { background: var(--azul); }
    .garantia.destacada h4 { font-size: 8.6pt; }
    .garantia.destacada h4, .garantia.destacada .garantia-texto, .garantia.destacada b { color: #fff; }
    .p5 .nota { padding: 7pt 9pt; font-size: 7.1pt; line-height: 9pt; }
`;

export function plantillaCotizacionCarga(datos: DatosCotizacionCarga, recursos: RecursosCotizacionCarga): string {
    const { logo, iconos } = recursos;

    return `
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">
            <title>Cotización ${escaparHtml(datos.folio)}</title>
            <style>${estilos(recursos)}</style>
        </head>
        <body>
            <section class="pagina p1">
                ${encabezado(logo, 'COTIZACIÓN', 'DE SEGUROS DE CARGA')}

                <div class="bloque folio">
                    <span><b>Folio:</b> ${escaparHtml(datos.folio)}</span>
                    <span><b>Fecha:</b> ${escaparHtml(datos.fecha)}</span>
                </div>

                <div class="bloque descripcion">
                    El presente documento se elabora con base en la información proporcionada por el solicitante para efectos de
                    cotización. Los términos, condiciones, coberturas y costos aquí descritos están sujetos a validación y
                    aceptación por parte de la compañía aseguradora correspondiente.
                </div>

                <div class="bloque campos">
                    ${campo('Nombre del Beneficiario', datos.beneficiario)}
                    ${campo('Tipo de Mercancía', datos.mercancia)}
                    ${campo('Transporte', datos.transporte)}
                    ${campo('Moneda', datos.moneda)}
                    ${campo('Valor de la Mercancía', datos.valorMercancia)}
                    ${campo('Estado de la Mercancía', datos.estadoMercancia)}
                    ${datos.cuota === null ? '' : campo('% Cuota', datos.cuota)}
                    ${campo('¿Es Carga Sobredimensionada?', datos.sobredimensionada)}
                </div>

                <div class="costo-minimo">* El costo mínimo de la póliza es de ${COSTO_MINIMO_POLIZA} m.n.</div>

                <div class="totales">
                    <div><span>SUBTOTAL</span><span>${datos.subtotal}</span></div>
                    <div><span>IVA</span><span>${datos.iva}</span></div>
                    <div class="total"><span>TOTAL</span><span>${datos.total}</span></div>
                </div>

                <div class="tipo-cambio">
                    Para sumas aseguradas en dólares se toma el tipo de cambio del día en que se emite la póliza de acuerdo al DOF
                </div>

                ${piePagina(recursos)}

                <div class="bloque aviso">
                    Esta cotización tiene únicamente fines informativos y no constituye un contrato de seguro, ni reemplaza, modifica
                    o garantiza la emisión de una póliza. La cobertura quedará sujeta a la aceptación de la aseguradora y a la emisión
                    de la póliza correspondiente.
                </div>
            </section>

            <section class="pagina p2">
                ${encabezado(logo, 'COBERTURAS')}

                <div class="bloque coberturas">
                    ${COBERTURAS.map((cobertura, i) => `<div class="tarjeta cobertura ${cobertura.length > 65 ? 'largo' : ''}"><span><b>${i + 1}.</b> ${cobertura}</span></div>`).join('')}
                </div>

                <div class="bloque tarjeta bodega">
                    <div>
                        <b>Bodega Privada/Cruce Fronterizo</b><br>
                        <b>Riesgos:</b> Solo incendio, rayo, explosión y/o robo con violencia.<br>
                        <b>Sin desconsolidación:</b> Salvo traspaleo logístico indispensable (ej. caja por contenedor).
                    </div>
                </div>

                <div class="icono-nota"><img src="${iconos.checklist}" alt=""></div>
                <div class="nota">
                    <div>
                        <b>Nota:</b> Para toda la mercancía nueva y que se asegure desde la recolección en origen en bodega de proveedor
                        aplica cobertura amplia, con las más de 50 coberturas antes mencionadas.<br>
                        Para los bienes usados, reconstruidos, devoluciones, así como los bienes que no sean cubiertos desde su origen
                        inicial (continuidad de viaje) aplica como cobertura en <b>Continuidad de Tránsito</b> y solamente tendrán las
                        coberturas de <b>Riesgos Ordinarios de Tránsito (R.O.T.), robo total, huelgas y alborotos populares, bodega a
                        bodega y maniobras de carga y descarga.</b>
                    </div>
                </div>
            </section>

            <section class="pagina p3">
                ${encabezado(logo, 'DEDUCIBLES')}

                <div class="bloque" style="top: 94pt;">
                    <h3 class="seccion">Deducibles (S. V. T. E.: Sobre el Valor Total del Embarque)</h3>
                    <p style="margin-top: 4pt;">Términos y condiciones del Servicio de Asesoría para la contratación de seguro de transporte de carga.</p>
                    <div class="lista-tarjetas">
                        ${DEDUCIBLES.map(texto => `<div class="tarjeta">${texto}</div>`).join('')}
                    </div>

                    <div class="nota">
                        <b>Nota:</b> En caso de siniestro procedente, donde existan más de 3 subcontrataciones de transportista, se
                        aplicará un recargo del 100% del deducible aplicable. Se aclara y queda acordado que los deducibles aplicarán
                        camión por camión, furgón por furgón y contenedor por contenedor.<br>
                        En los casos del deducible de 15% (Estándar de robo) aplicará un mínimo de 450 USD
                    </div>

                    <p>
                        Quedan excluídos los daños preexistentes, así como la mala estiba y/o flejado y/o sujeción de los bienes
                        asegurados al medio de transporte sin ocurrencia directa de algún R.O.T.
                    </p>

                    <h3 class="seccion" style="margin-top: 9pt;">Mercancías con deducible estandar de 15%</h3>
                    <p style="margin-top: 1pt;">
                        El deducible 0% aplicará siempre que el bien a asegurar no sea mencionado en el siguiente listado y/o se
                        encuentre en el listado de bienes excluídos:
                    </p>
                    <div class="lista-tarjetas">
                        ${MERCANCIAS_DEDUCIBLE_15.map(texto => `<div class="tarjeta">${texto}</div>`).join('')}
                    </div>
                </div>

                <div class="bloque sensibles">
                    <h4>Bienes<br>Sensibles a<br>Robo</h4>
                    <ul>${BIENES_SENSIBLES_ROBO.map(bien => `<li>${bien}</li>`).join('')}</ul>
                </div>

                <div class="bloque lema">
                    ASEGURAMOS LA CONTINUIDAD DE TU NEGOCIO
                    <small>Especialistas en seguros estratégicos de carga y contenedores</small>
                </div>

                ${piePagina(recursos)}
            </section>

            <section class="pagina p4">
                ${encabezado(logo, 'Garantías de cobertura', 'Medidas de seguridad obligatorias')}

                <div class="bloque barra">Monitoreo Satelital</div>

                <div class="bloque monitoreo">
                    ${MONITOREO_SATELITAL.map(texto => `<div class="tarjeta"><div>${texto}</div></div>`).join('')}
                    <div class="nota">
                        <b>Nota:</b> Es condición indispensable para la presente cobertura que se deberá cumplir con las siguientes
                        medidas de prevención con el objeto de evitar o minimizar las posibles pérdidas y/o daños en su carga y está de
                        acuerdo en que se duplica el deducible por parte de la presente en el momento en que el asegurado o a quien
                        quiera que éste contrate falte a cualquiera de ellas. Se aclara que, en caso de siniestro, si la garantía de
                        cobertura no tiene relación directa con el siniestro, dicha garantía no tendrá efecto.
                    </div>
                </div>

                ${piePagina(recursos)}
            </section>

            <section class="pagina p5">
                ${encabezado(logo, 'Garantías de cobertura', 'Medidas de seguridad obligatorias')}

                <div class="columna izquierda">
                    ${GARANTIAS_IZQUIERDA.map(garantia => tarjetaGarantia(garantia, recursos)).join('')}
                    <div class="nota"><b>*CUSTODIA SATELITAL:</b> Servicio proporcionado a través de Assist Cargo por tan solo $300 + IVA</div>
                </div>
                <div class="columna derecha">
                    ${GARANTIAS_DERECHA.map(garantia => tarjetaGarantia(garantia, recursos)).join('')}
                </div>

                ${piePagina(recursos)}
            </section>
        </body>
        </html>
    `;
}
