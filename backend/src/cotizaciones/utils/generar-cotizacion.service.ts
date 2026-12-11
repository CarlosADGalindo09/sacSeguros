import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import * as puppeteer from 'puppeteer';
import * as path from 'path';
import * as fs from 'fs';
import { COSTO_MINIMO_POLIZA, ICONOS_CARGA, IconoCarga, plantillaCotizacionCarga } from './plantilla-cotizacion-carga';

const TIPOS_MIME: Record<string, string> = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.ttf': 'font/ttf',
};

@Injectable()
export class PdfCotizacionService implements OnModuleDestroy {

    private readonly logger = new Logger(PdfCotizacionService.name);

    //UN SOLO CHROMIUM COMPARTIDO POR TODAS LAS PETICIONES (ARRANCARLO CUESTA 0.5-2s). SE LANZA EN LA
    //PRIMERA PETICION Y SI SE CAE SE VUELVE A LANZAR EN LA SIGUIENTE
    private browserPromise: Promise<puppeteer.Browser> | null = null;

    //LAS IMAGENES Y FUENTES NO CAMBIAN EN TIEMPO DE EJECUCION: SE LEEN Y CONVIERTEN A BASE64 UNA SOLA VEZ
    private readonly archivoCache = new Map<string, Promise<string>>();

    async onModuleDestroy() {
        if (!this.browserPromise) return;
        try {
            const browser = await this.browserPromise;
            await browser.close();
        } catch {
            //SI NUNCA ARRANCO O YA ESTABA CERRADO NO HAY NADA QUE HACER
        } finally {
            this.browserPromise = null;
        }
    }

    async generarPdfCotizacionCarga(cotizacion: any) {

        const [logo, qr, fuenteRegular, fuenteBold, ...iconos] = await Promise.all([
            this.archivoToBase64('./public/images/carga/logoSacEslogan.png'),
            this.archivoToBase64('./public/images/carga/qrWhatsapp.png'),
            this.archivoToBase64('./public/fonts/poppins/Poppins-Regular.ttf'),
            this.archivoToBase64('./public/fonts/poppins/Poppins-Bold.ttf'),
            ...ICONOS_CARGA.map(icono => this.archivoToBase64(`./public/images/carga/iconos/${icono}.svg`)),
        ]);

        const htmlTemplate = plantillaCotizacionCarga(
            {
                folio: cotizacion.folioCot ?? '',
                fecha: this.formatearFecha(cotizacion.fechaAltaCot),
                beneficiario: cotizacion.nomClienteCot ?? '',
                mercancia: cotizacion.mercanciaCot ?? '',
                transporte: cotizacion.transporteCot ?? '',
                moneda: cotizacion.monedaCot ?? '',
                valorMercancia: this.formatearMoneda(cotizacion.sumaAseguradaCot),
                estadoMercancia: cotizacion.estadoMercanciaCot ?? '',
                cuota: this.ocultarCuota(cotizacion) ? null : `${cotizacion.cuotaSeguroCot ?? ''}%`,
                sobredimensionada: cotizacion.sobredimensionadaCot ?? '',
                subtotal: this.formatearMoneda(cotizacion.costoSeguroCot),
                iva: this.formatearMoneda(cotizacion.ivaSeguroCot),
                total: this.formatearMoneda(cotizacion.costoTotalSeguroCot),
            },
            {
                logo,
                qr,
                fuenteRegular,
                fuenteBold,
                iconos: Object.fromEntries(ICONOS_CARGA.map((icono, i) => [icono, iconos[i]])) as Record<IconoCarga, string>,
            },
        );

        return this.renderizarPdf(htmlTemplate, {
            format: 'letter',
            printBackground: true,
            margin: { top: 0, right: 0, bottom: 0, left: 0 }
        });

    }

    async generarPdfCotizacionContenedor(cotizacion: any) {

        //SE INCRUSTAN EN BASE64 (IGUAL QUE EN CARGA) PARA QUE PUPPETEER NO DEPENDA DE ACCESO HTTP AL BACKEND
        const [hojaUno, hojaDos] = await Promise.all([
            this.archivoToBase64('./public/images/contenedor/01_contenedor.jpg'),
            this.archivoToBase64('./public/images/contenedor/02_contenedor.jpg'),
        ]);

        const htmlTemplate = `
            <!DOCTYPE html>
            <html lang="es">
            <head>
                <meta charset="UTF-8">
                <style>

                    * {
                        margin: 0;
                        padding: 0;
                        box-sizing: border-box;
                    }

                    body {
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        background: #fff;
                        color: #1a3a6e;
                        line-height: 1.4;
                    }

                    .page {
                        max-width: 1200px;
                        margin: 0 auto;
                        padding: 20px 30px 40px;
                    }

                    .background {
                        width: 100%;
                        height: 100%;
                        object-fit: cover;
                        display: block;
                    }


                    /*==================================
                    PAGINA 1
                    ==================================*/

                    .tabla{

                        position:absolute;

                        top:430px;

                        left:535px;

                        border-collapse:collapse;

                    }

                    .tabla td{

                        width:135px;

                        height:96px;

                        text-align:center;

                        vertical-align:middle;

                        font-size:18px;

                        font-weight:bold;

                        color:#003A8C;
                    }

                    .usd{

                        color:#003A8C;
                    }

                    .mxn{

                        color:#ff6600;
                    }


                </style>
            </head>
            <body>

                <div class="page">
                    <img class="background" src="${hojaUno}" alt="">
                    <table class="tabla">

                        <tbody>

                            <tr>
                                <td class="usd">${this.formatearMoneda(cotizacion.calcularContenedorSecoCot)}</td>
                                <td class="mxn">${this.formatearMoneda(cotizacion.costoContenedorSecoCot)}</td>
                            </tr>

                            <tr>
                                <td class="usd">${this.formatearMoneda(cotizacion.calcularContenedorRefrigeradoCot)}</td>
                                <td class="mxn">${this.formatearMoneda(cotizacion.costoContenedorRefrigeradoCot)}</td>
                            </tr>

                            <tr>
                                <td class="usd">${this.formatearMoneda(cotizacion.calcularContenedorIsotanqueCot)}</td>
                                <td class="mxn">${this.formatearMoneda(cotizacion.costoContenedorIsotanqueCot)}</td>
                            </tr>

                        </tbody>

                    </table>
                </div>

                <!-- Páginas de fondo -->
                <div class="page"><img class="background" src="${hojaDos}" alt=""></div>
            </body>
            </html>
        `;

        return this.renderizarPdf(htmlTemplate, {
            format: 'letter',
            landscape: true,
            printBackground: true,
            margin: { top: 0, right: 0, bottom: 0, left: 0 }
        });

    }

    async generarPdfCotizacionCompleta(cotizacion: any) {

        //SE INCRUSTAN EN BASE64 (IGUAL QUE EN CARGA) PARA QUE PUPPETEER NO DEPENDA DE ACCESO HTTP AL BACKEND
        const [
            hojaUno, hojaDos, hojaTres, hojaCuatro, hojaCinco, hojaSeis,
            hojaSiete, hojaOcho, hojaNueve, hojaDiez, hojaOnce,
        ] = await Promise.all(
            Array.from({ length: 11 }, (_, i) =>
                this.archivoToBase64(`./public/images/completa/${String(i + 1).padStart(2, '0')}_completa.jpg`)
            )
        );
        const fuenteBold = await this.archivoToBase64('./public/fonts/poppins/Poppins-Bold.ttf');

        const htmlTemplate = `
            <!DOCTYPE html>
            <html lang="es">
            <head>
                <meta charset="UTF-8">
                <style>
                    @page {
                        size: Letter;
                        margin: 0;
                    }

                    * {
                        box-sizing: border-box;
                        margin: 0;
                        padding: 0;
                    }

                    body {
                        font-family: Arial, Helvetica, sans-serif;
                        background: #fff;
                    }

                    .page {
                        width: 216mm;
                        height: 279mm;
                        position: relative;
                        overflow: hidden;
                        page-break-after: always;
                    }

                    .background {
                        width: 100%;
                        height: 100%;
                        object-fit: cover;
                        display: block;
                    }

                    /*==================================
                    PAGINA 1
                    ==================================*/

                    .cliente{
                        position:absolute;
                        top:75px;
                        left:430px;
                        width:290px;

                        display:flex;
                        flex-direction:column;
                        gap:10px;

                        color:#1d1d1d;
                        font-family:Arial, Helvetica, sans-serif;
                    }

                    .cliente-nombre{
                        font-size:22px;
                        font-weight:700;
                        color:#0B3A82;
                        text-transform:uppercase;
                        border-bottom:2px solid #F58220;
                        padding-bottom:6px;
                        line-height:26px;

                        display:-webkit-box;
                        -webkit-line-clamp:2;
                        -webkit-box-orient:vertical;
                        overflow:hidden;
                    }

                    .cliente-info{
                        display:flex;
                        align-items:center;
                        font-size:16px;
                        line-height:22px;
                    }

                    .label{
                        width:65px;
                        color:#6B7280;
                        font-weight:600;
                    }

                    .valor{
                        color:#1F2937;
                        font-weight:700;
                    }


                    /*==================================
                    PAGINA 2
                    ==================================*/

                    .cuota{

                        position:absolute;

                        top:780px;
                        left:515px;

                        width:220px;

                        text-align:center;

                        color:#ff6600;

                        font-size:52px;

                        font-weight:bold;
                    }


                    @font-face {
                        font-family: 'Poppins';
                        font-weight: 700;
                        src: url('${fuenteBold}') format('truetype');
                    }

                    /* CUBRE EL COSTO MINIMO ANTERIOR ($1,000.00) QUE VIENE IMPRESO EN 05_completa.jpg */
                    .prima-minima{
                        position:absolute;
                        top:81.2%;
                        left:63%;
                        width:26%;
                        height:6.8%;
                        display:flex;
                        align-items:center;
                        justify-content:center;
                        background:#fdfdfd;
                        color:#00237a;
                        font-family:'Poppins', Arial, Helvetica, sans-serif;
                        font-size:13.5px;
                        font-weight:700;
                        line-height:19.5px;
                        text-align:center;
                    }

                    /*==================================
                    PAGINA 3
                    ==================================*/

                    .tabla{

                        position:absolute;

                        top:330px;

                        left:410px;

                        border-collapse:collapse;

                    }

                    .tabla td{

                        width:115px;

                        height:82px;

                        text-align:center;

                        vertical-align:middle;

                        font-size:18px;

                        font-weight:bold;

                        color:#003A8C;
                    }

                    .usd{

                        color:#003A8C;
                    }

                    .mxn{

                        color:#ff6600;
                    }


                </style>
            </head>
            <body>
                <div class="page">
                    <img class="background" src="${hojaUno}" alt="">
                    <div class="cliente">
                        <div class="cliente-nombre">
                            ${cotizacion.nomClienteCot}
                        </div>

                        <div class="cliente-info">
                            <span class="label">Folio</span>
                            <span class="valor">${cotizacion.folioCot}</span>
                        </div>

                        <div class="cliente-info">
                            <span class="label">Fecha</span>
                            <span class="valor">${this.formatearFecha(cotizacion.fechaAltaCot)}</span>
                        </div>
                    </div>
                </div>

                <div class="page"><img class="background" src="${hojaDos}" alt=""></div>
                <div class="page"><img class="background" src="${hojaTres}" alt=""></div>
                <div class="page"><img class="background" src="${hojaCuatro}" alt=""></div>

                <div class="page">
                    <img class="background" src="${hojaCinco}" alt="">
                    ${this.ocultarCuota(cotizacion) ? '' : `<div class="cuota">${cotizacion.cuotaSeguroCot}%</div>`}
                    <div class="prima-minima">*En todos los casos aplica una<br>prima mínima de ${COSTO_MINIMO_POLIZA}<br>más IVA.</div>
                </div>

                <div class="page"><img class="background" src="${hojaSeis}" alt=""></div>
                <div class="page"><img class="background" src="${hojaSiete}" alt=""></div>
                <div class="page"><img class="background" src="${hojaOcho}" alt=""></div>
                <div class="page"><img class="background" src="${hojaNueve}" alt=""></div>

                <div class="page">
                    <img class="background" src="${hojaDiez}" alt="">
                    <table class="tabla">

                        <tbody>

                            <tr>
                                <td class="usd">${this.formatearMoneda(cotizacion.calcularContenedorSecoCot)}</td>
                                <td class="mxn">${this.formatearMoneda(cotizacion.costoContenedorSecoCot)}</td>
                            </tr>

                            <tr>
                                <td class="usd">${this.formatearMoneda(cotizacion.calcularContenedorRefrigeradoCot)}</td>
                                <td class="mxn">${this.formatearMoneda(cotizacion.costoContenedorRefrigeradoCot)}</td>
                            </tr>

                            <tr>
                                <td class="usd">${this.formatearMoneda(cotizacion.calcularContenedorIsotanqueCot)}</td>
                                <td class="mxn">${this.formatearMoneda(cotizacion.costoContenedorIsotanqueCot)}</td>
                            </tr>

                        </tbody>

                    </table>
                </div>

                <!-- Páginas de fondo -->
                <div class="page"><img class="background" src="${hojaOnce}" alt=""></div>
            </body>
            </html>
        `;

        return this.renderizarPdf(htmlTemplate, {
            format: 'letter',
            printBackground: true,
            margin: { top: 0, right: 0, bottom: 0, left: 0 }
        });

    }

    //DEVUELVE EL CHROMIUM COMPARTIDO; LO LANZA SI NO EXISTE O SI SE DESCONECTO (CRASH, OOM, ETC.)
    private getBrowser(): Promise<puppeteer.Browser> {
        if (!this.browserPromise) {
            this.browserPromise = puppeteer.launch({
                executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
                headless: true,
                args: [
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-dev-shm-usage',
                ]
            }).then(browser => {
                browser.on('disconnected', () => {
                    this.logger.warn('Chromium se desconectó; se relanzará en la próxima petición');
                    this.browserPromise = null;
                });
                return browser;
            }).catch(error => {
                //SI FALLA EL ARRANQUE NO SE GUARDA LA PROMESA RECHAZADA, ASI LA SIGUIENTE PETICION REINTENTA
                this.browserPromise = null;
                throw error;
            });
        }
        return this.browserPromise;
    }

    //GENERA EL PDF EN UNA PESTAÑA NUEVA DEL CHROMIUM COMPARTIDO. LA PESTAÑA SIEMPRE SE CIERRA (finally),
    //AUNQUE FALLE EL RENDER, PARA NO ACUMULAR MEMORIA EN EL SERVIDOR
    private async renderizarPdf(htmlTemplate: string, opcionesPdf: puppeteer.PDFOptions): Promise<Buffer> {
        const browser = await this.getBrowser();
        const page = await browser.newPage();

        try {
            //LAS IMAGENES VAN EN BASE64 DENTRO DEL HTML, ASI QUE CON 'load' YA ESTAN DECODIFICADAS
            await page.setContent(htmlTemplate, { waitUntil: 'load' });

            //EN LUGAR DE UNA ESPERA FIJA, SOLO SE ESPERA A QUE LAS FUENTES ESTEN LISTAS
            await page.evaluate(() => document.fonts.ready);

            const pdfUint8Array = await page.pdf(opcionesPdf);
            return Buffer.from(pdfUint8Array);

        } finally {
            await page.close().catch(() => undefined);
        }
    }

    private archivoToBase64(filePath: string): Promise<string> {
        const enCache = this.archivoCache.get(filePath);
        if (enCache) return enCache;

        //RUTA RELATIVA A LA RAIZ DEL PROYECTO (FUNCIONA DESDE src Y DESDE dist)
        const projectRoot = path.join(__dirname, '..', '..', '..');
        const fullPath = path.join(projectRoot, filePath);
        const extension = path.extname(filePath).toLowerCase();
        const mime = TIPOS_MIME[extension] ?? 'image/png';

        const promesa = fs.promises.readFile(fullPath)
            .then(buffer => `data:${mime};base64,${buffer.toString('base64')}`)
            .catch(error => {
                //NO SE CACHEA EL ERROR: SI EL ARCHIVO SE CORRIGE, LA SIGUIENTE PETICION LO VUELVE A INTENTAR
                this.archivoCache.delete(filePath);
                this.logger.error(`Error al cargar ${filePath} (${fullPath})`);
                throw error;
            });

        this.archivoCache.set(filePath, promesa);
        return promesa;
    }

    //isCuotaVisibleCot GUARDA EL CHECK "NO MOSTRAR CUOTA EN COTIZACION": true = OCULTAR. MYSQL LO DEVUELVE COMO 0/1
    private ocultarCuota(cotizacion: any): boolean {
        return Number(cotizacion.isCuotaVisibleCot) === 1 || cotizacion.isCuotaVisibleCot === true;
    }

    // Formatear fecha a dd/mm/aaaa
    private formatearFecha(fecha: string | Date): string {
        if (!fecha) return '';

        //LAS COLUMNAS 'date' LLEGAN COMO STRING 'YYYY-MM-DD'. new Date('YYYY-MM-DD') LA INTERPRETA COMO
        //MEDIANOCHE UTC Y AL LEERLA EN HORA LOCAL (UTC-6) DA EL DIA ANTERIOR, POR ESO SE TOMAN LAS PARTES DIRECTO
        if (typeof fecha === 'string') {
            const match = fecha.match(/^(\d{4})[-/](\d{2})[-/](\d{2})/);
            if (match) return `${match[3]}/${match[2]}/${match[1]}`;
        }

        const date = new Date(fecha);
        if (isNaN(date.getTime())) return fecha.toString(); // Si no es válida, devuelve original
        
        const dia = String(date.getDate()).padStart(2, '0');
        const mes = String(date.getMonth() + 1).padStart(2, '0');
        const anio = date.getFullYear();
        
        return `${dia}/${mes}/${anio}`;
    }

    // Formatear moneda con $ y dos decimales
    private formatearMoneda(valor: number | string): string {
        if (valor === null || valor === undefined) return '$0.00';
        
        const numero = typeof valor === 'string' ? parseFloat(valor) : valor;
        if (isNaN(numero)) return '$0.00';
        
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(numero);
    }

}
