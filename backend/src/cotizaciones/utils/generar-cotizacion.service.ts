import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import * as puppeteer from 'puppeteer';
import * as path from 'path';
import * as fs from 'fs';


@Injectable()
export class PdfCotizacionService implements OnModuleDestroy {

    private readonly logger = new Logger(PdfCotizacionService.name);

    //UN SOLO CHROMIUM COMPARTIDO POR TODAS LAS PETICIONES (ARRANCARLO CUESTA 0.5-2s). SE LANZA EN LA
    //PRIMERA PETICION Y SI SE CAE SE VUELVE A LANZAR EN LA SIGUIENTE
    private browserPromise: Promise<puppeteer.Browser> | null = null;

    //LAS IMAGENES NO CAMBIAN EN TIEMPO DE EJECUCION: SE LEEN Y CONVIERTEN A BASE64 UNA SOLA VEZ
    private readonly imageCache = new Map<string, Promise<string>>();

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


        const [logoSac, piePagina, paginaDos, paginaTres, paginaCuatro, paginaCinco] =
        await Promise.all([
            this.imageToBase64('./public/images/logoSac_pdf.png'),
            this.imageToBase64('./public/images/carga/piePaginaUnoCotizacionCarga.jpg'),
            this.imageToBase64('./public/images/carga/paginaDosCotizacionCarga.jpg'),
            this.imageToBase64('./public/images/carga/paginaTresCotizacionCarga.jpg'),
            this.imageToBase64('./public/images/carga/paginaCuatroCotizacionCarga.jpg'),
            this.imageToBase64('./public/images/carga/paginaCincoCotizacionCarga.jpg'),
        ]);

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

                    /* HEADER */
                    .header {
                        display: flex;
                        justify-content: space-between;
                        align-items: flex-start;
                        padding: 15mm 18mm 0 18mm;
                    }

                    .header-left {
                        display: flex;
                        align-items: flex-start;
                        gap: 15px;
                    }

                    .header-right {
                        text-align: right;
                    }

                    .folio-fecha {
                        font-size: 14px;
                        color: #003e7c;
                        line-height: 1.5;
                        margin-top: 10px;
                    }

                    .logo-left, .logo-right {
                        width: 140px;
                        object-fit: contain;
                    }

                    .titulo h1 {
                        color: #0056a4;
                        font-size: 34px;
                        font-weight: 700;
                        line-height: 1;
                    }

                    .titulo h2 {
                        color: #9ba7b7;
                        font-size: 26px;
                        font-weight: 400;
                        line-height: 1.1;
                    }

                    /* DESCRIPCIÓN */
                    .descripcion {
                        margin: 20px 18mm 15px 18mm;
                        color: #4d6480;
                        font-size: 13px;
                        line-height: 1.6;
                        text-align: justify;
                    }

                    /* TABLA */
                    .contenedor-tabla {
                        margin: 10px 18mm 15px 18mm;
                    }

                    .fila {
                        display: grid;
                        grid-template-columns: 280px 1fr;
                    }

                    .label {
                        background: #0d4f8b;
                        color: white;
                        padding: 12px 14px;
                        font-size: 14px;
                        font-weight: 600;
                    }

                    .value {
                        display: flex;
                        align-items: center;
                        text-align: center;
                        padding: 12px 14px;
                        border-bottom: 3px solid #2e7bd7;
                        color: #333;
                        font-size: 15px;
                        font-weight: 500;
                    }

                    /* TOTALES */
                    .totales {
                        width: 320px;
                        margin: 20px 18mm 20px auto;
                    }

                    .total-row {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        margin-bottom: 10px;
                    }

                    .total-label {
                        font-weight: 700;
                        color: #003e7c;
                    }

                    .total-value {
                        width: 160px;
                        background: #f6a400;
                        color: white;
                        text-align: right;
                        padding: 10px;
                        font-weight: bold;
                    }

                    /* FOOTER */
                    .footer {
                        position: absolute;
                        left: 0;
                        right: 0;
                        bottom: 0;
                        width: 100%;
                        height: 50mm;           /* Ajusta esta altura según tu imagen */
                    }

                    .qr {
                        width: 790px;
                        height: 100%;
                        object-fit: cover;      /* Cubre todo el área */
                        display: block;
                        image-rendering: crisp-edges;
                        image-rendering: -webkit-optimize-contrast;
                    }

                </style>
            </head>
            <body>
                <div class="page">
                    <div class="header">
                        <div class="header-left">
                            <div class="titulo">
                                <h1>COTIZACIÓN</h1>
                                <h2>DE SEGUROS</h2>
                                <h2>DE CARGA</h2>
                            </div>
                        </div>
                        
                        <div class="header-right">
                            <img src="${logoSac}" class="logo-left" alt="Logo SAC">
                            <div class="folio-fecha">
                                <strong>Folio:</strong> ${cotizacion.folioCot}<br>
                                <strong>Fecha:</strong> ${this.formatearFecha(cotizacion.fechaAltaCot)}
                            </div>
                        </div>
                    </div>

                    <div class="descripcion">
                        El presente documento se elabora con base en la información
                        proporcionada por el solicitante para efectos de cotización.
                        Los términos, condiciones, coberturas y costos aquí descritos
                        están sujetos a validación y aceptación por parte de la compañía
                        aseguradora correspondiente.
                    </div>

                    <div class="contenedor-tabla">
                        <div class="fila"><div class="label">Nombre del Beneficiario</div><div class="value">${cotizacion.nomClienteCot}</div></div>
                        <div class="fila"><div class="label">Tipo de Mercancía</div><div class="value">${cotizacion.mercanciaCot}</div></div>
                        <div class="fila"><div class="label">Transporte</div><div class="value">${cotizacion.transporteCot}</div></div>
                        <div class="fila"><div class="label">Moneda</div><div class="value">${cotizacion.monedaCot}</div></div>
                        <div class="fila"><div class="label">Valor de la Mercancía</div><div class="value">${this.formatearMoneda(cotizacion.sumaAseguradaCot)}</div></div>
                        <div class="fila"><div class="label">Estado de la Mercancía</div><div class="value">${cotizacion.estadoMercanciaCot}</div></div>
                        ${this.ocultarCuota(cotizacion) ? '' : `<div class="fila"><div class="label">% Cuota</div><div class="value">${cotizacion.cuotaSeguroCot}%</div></div>`}
                        <div class="fila"><div class="label">¿Es Carga Sobredimensionada?</div><div class="value">${cotizacion.sobredimensionadaCot}</div></div>
                    </div>

                    <div class="nota" style="margin: 5px 18mm 15px;">
                        * El costo mínimo de la póliza es de $1,000.00 m.n.
                    </div>

                    <div class="totales">
                        <div class="total-row">
                            <span class="total-label">SUBTOTAL</span>
                            <span class="total-value">${this.formatearMoneda(cotizacion.costoSeguroCot)}</span>
                        </div>
                        <div class="total-row">
                            <span class="total-label">IVA</span>
                            <span class="total-value">${this.formatearMoneda(cotizacion.ivaSeguroCot)}</span>
                        </div>
                        <div class="total-row">
                            <span class="total-label">TOTAL</span>
                            <span class="total-value">${this.formatearMoneda(cotizacion.costoTotalSeguroCot)}</span>
                        </div>
                    </div>

                    <div class="footer">
                        <img src="${piePagina}" class="qr" alt="QR">
                    </div>
                </div>

                <!-- Páginas de fondo -->
                <div class="page"><img class="background" src="${paginaDos}" alt=""></div>
                <div class="page"><img class="background" src="${paginaTres}" alt=""></div>
                <div class="page"><img class="background" src="${paginaCuatro}" alt=""></div>
                <div class="page"><img class="background" src="${paginaCinco}" alt=""></div>
            </body>
            </html>
        `;

        return this.renderizarPdf(htmlTemplate, {
            format: 'letter',
            printBackground: true,
            margin: { top: 0, right: 0, bottom: 0, left: 0 }
        });

    }

    async generarPdfCotizacionContenedor(cotizacion: any) {

        //SE INCRUSTAN EN BASE64 (IGUAL QUE EN CARGA) PARA QUE PUPPETEER NO DEPENDA DE ACCESO HTTP AL BACKEND
        const [hojaUno, hojaDos] = await Promise.all([
            this.imageToBase64('./public/images/contenedor/01_contenedor.jpg'),
            this.imageToBase64('./public/images/contenedor/02_contenedor.jpg'),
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
                this.imageToBase64(`./public/images/completa/${String(i + 1).padStart(2, '0')}_completa.jpg`)
            )
        );

        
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

    private imageToBase64(filePath: string): Promise<string> {
        const enCache = this.imageCache.get(filePath);
        if (enCache) return enCache;

        //RUTA RELATIVA A LA RAIZ DEL PROYECTO (FUNCIONA DESDE src Y DESDE dist)
        const projectRoot = path.join(__dirname, '..', '..', '..');
        const fullPath = path.join(projectRoot, filePath);
        const extension = path.extname(filePath).toLowerCase();
        const mime = extension === '.jpg' || extension === '.jpeg' ? 'image/jpeg' : 'image/png';

        const promesa = fs.promises.readFile(fullPath)
            .then(buffer => `data:${mime};base64,${buffer.toString('base64')}`)
            .catch(error => {
                //NO SE CACHEA EL ERROR: SI EL ARCHIVO SE CORRIGE, LA SIGUIENTE PETICION LO VUELVE A INTENTAR
                this.imageCache.delete(filePath);
                this.logger.error(`Error al cargar ${filePath} (${fullPath})`);
                throw error;
            });

        this.imageCache.set(filePath, promesa);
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
