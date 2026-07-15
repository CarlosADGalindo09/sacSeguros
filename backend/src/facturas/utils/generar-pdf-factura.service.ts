import { Injectable } from '@nestjs/common';
import * as puppeteer from 'puppeteer';
import * as path from 'path';
import * as fs from 'fs';


@Injectable()
export class PdfFacturaService {

    async generarPdfFacturaCarga(Factura: any) {

        const [logoSac, logoAig] = 
        await Promise.all([
            this.imageToBase64('./public/images/logoSac.png'),
            this.imageToBase64('./public/images/logoAig.png'),
        ]);

        /* const htmlTemplate = `
            <!DOCTYPE html>
            <html lang="es">

            <head>
                <meta charset="UTF-8">
                <title>Factura CFDI 4.0</title>

                <style>
                    * {
                        margin: 0;
                        padding: 0;
                        box-sizing: border-box;
                    }

                    @page {
                        margin: 20px;
                    }

                    body {
                        font-family: Arial, Helvetica, sans-serif;
                        color: #243447;
                        font-size: 11px;
                        line-height: 1.4;
                    }

                    .container {
                        width: 100%;
                    }

                    .header {
                        display: flex;
                        justify-content: space-between;
                        align-items: flex-start;
                        border-bottom: 3px solid #005897;
                        padding-bottom: 15px;
                        margin-bottom: 15px;
                    }

                    .logo-section {
                        width: 60%;
                    }

                    .logo {
                        width: 180px;
                        margin-bottom: 10px;
                    }

                    .empresa {
                        font-size: 18px;
                        font-weight: bold;
                        color: #005897;
                    }

                    .cfdi-box {
                        width: 35%;
                        border: 1px solid #005897;
                        border-radius: 6px;
                        overflow: hidden;
                    }

                    .cfdi-title {
                        background: #005897;
                        color: white;
                        text-align: center;
                        padding: 10px;
                        font-size: 18px;
                        font-weight: bold;
                    }

                    .cfdi-info {
                        padding: 12px;
                    }

                    .cfdi-info table {
                        width: 100%;
                    }

                    .cfdi-info td {
                        padding: 3px 0;
                        font-size: 10px;
                    }

                    .section {
                        margin-bottom: 12px;
                    }

                    .section-title {
                        background: #005897;
                        color: white;
                        padding: 8px 10px;
                        font-weight: bold;
                        font-size: 12px;
                    }

                    .card {
                        border: 1px solid #d9e2ec;
                        border-top: none;
                        padding: 10px;
                    }

                    .grid-2 {
                        display: flex;
                        gap: 10px;
                    }

                    .col {
                        flex: 1;
                    }

                    .info-table {
                        width: 100%;
                        border-collapse: collapse;
                    }

                    .info-table td {
                        padding: 4px;
                        vertical-align: top;
                    }

                    .label {
                        font-weight: bold;
                        color: #005897;
                    }

                    .conceptos {
                        width: 100%;
                        border-collapse: collapse;
                    }

                    .conceptos thead {
                        background: #005897;
                        color: white;
                    }

                    .conceptos th {
                        padding: 8px;
                        font-size: 10px;
                        text-align: left;
                    }

                    .conceptos td {
                        border: 1px solid #d9e2ec;
                        padding: 8px;
                        font-size: 10px;
                    }

                    .text-center {
                        text-align: center;
                    }

                    .text-right {
                        text-align: right;
                    }

                    .totales-container {
                        display: flex;
                        justify-content: space-between;
                        margin-top: 15px;
                    }

                    .importe-letra {
                        width: 58%;
                        border: 1px solid #d9e2ec;
                        padding: 10px;
                        border-radius: 4px;
                    }

                    .totales {
                        width: 38%;
                    }

                    .totales table {
                        width: 100%;
                        border-collapse: collapse;
                    }

                    .totales td {
                        border: 1px solid #d9e2ec;
                        padding: 8px;
                    }

                    .total-final {
                        background: #005897;
                        color: white;
                        font-weight: bold;
                        font-size: 14px;
                    }

                    .qr-section {
                        display: flex;
                        gap: 15px;
                        margin-top: 15px;
                    }

                    .qr-box {
                        width: 180px;
                        border: 1px solid #d9e2ec;
                        padding: 10px;
                        text-align: center;
                    }

                    .qr-box img {
                        width: 140px;
                        height: 140px;
                    }

                    .fiscal-data {
                        flex: 1;
                        border: 1px solid #d9e2ec;
                        padding: 10px;
                    }

                    .fiscal-data table {
                        width: 100%;
                    }

                    .fiscal-data td {
                        padding: 4px;
                    }

                    .sello-section {
                        margin-top: 15px;
                    }

                    .sello-title {
                        background: #f4f7fa;
                        border: 1px solid #d9e2ec;
                        padding: 6px;
                        font-weight: bold;
                        color: #005897;
                    }

                    .sello-box {
                        border: 1px solid #d9e2ec;
                        border-top: none;
                        padding: 10px;
                        font-size: 8px;
                        word-break: break-all;
                        line-height: 1.5;
                    }

                    .footer {
                        margin-top: 15px;
                        text-align: center;
                        font-size: 9px;
                        color: #666;
                    }
                </style>
            </head>

            <body>

                <div class="container">

                    <div class="header">

                        <div class="logo-section">
                            <img src=${logoSac} class="logo">

                            <div class="empresa">
                                ${variable}
                            </div>

                            <div>
                                RFC: ${variable}
                            </div>
                        </div>

                        <div class="cfdi-box">

                            <div class="cfdi-title">
                                FACTURA CFDI 4.0
                            </div>

                            <div class="cfdi-info">
                                <table>
                                    <tr>
                                        <td><b>Serie:</b></td>
                                        <td>${variable}</td>
                                    </tr>
                                    <tr>
                                        <td><b>Folio:</b></td>
                                        <td>${variable}</td>
                                    </tr>
                                    <tr>
                                        <td><b>Fecha:</b></td>
                                        <td>${variable}</td>
                                    </tr>
                                    <tr>
                                        <td><b>Moneda:</b></td>
                                        <td>MXN</td>
                                    </tr>
                                    <tr>
                                        <td><b>Tipo:</b></td>
                                        <td>Ingreso</td>
                                    </tr>
                                </table>
                            </div>

                        </div>

                    </div>

                    <div class="grid-2">

                        <div class="col">

                            <div class="section">
                                <div class="section-title">EMISOR</div>

                                <div class="card">
                                    <table class="info-table">
                                        <tr>
                                            <td class="label">RFC:</td>
                                            <td>${variable}</td>
                                        </tr>
                                        <tr>
                                            <td class="label">Razón Social:</td>
                                            <td>${variable}</td>
                                        </tr>
                                        <tr>
                                            <td class="label">Régimen Fiscal:</td>
                                            <td>${variable}</td>
                                        </tr>
                                    </table>
                                </div>
                            </div>

                        </div>

                        <div class="col">

                            <div class="section">
                                <div class="section-title">RECEPTOR</div>

                                <div class="card">
                                    <table class="info-table">
                                        <tr>
                                            <td class="label">RFC:</td>
                                            <td>${variable}</td>
                                        </tr>
                                        <tr>
                                            <td class="label">Nombre:</td>
                                            <td>${variable}</td>
                                        </tr>
                                        <tr>
                                            <td class="label">Uso CFDI:</td>
                                            <td>${variable}</td>
                                        </tr>
                                        <tr>
                                            <td class="label">Régimen Fiscal:</td>
                                            <td>${variable}</td>
                                        </tr>
                                    </table>
                                </div>

                            </div>

                        </div>

                    </div>

                    <table class="conceptos">

                        <thead>
                            <tr>
                                <th>Clave SAT</th>
                                <th>Cantidad</th>
                                <th>Unidad</th>
                                <th>Descripción</th>
                                <th>Valor Unitario</th>
                                <th>Importe</th>
                            </tr>
                        </thead>

                        <tbody>

                            <tr>
                                <td>${variable}</td>
                                <td class="text-center">1</td>
                                <td>${variable}</td>
                                <td>${variable}</td>
                                <td class="text-right">${variable}</td>
                                <td class="text-right">${variable}</td>
                            </tr>

                        </tbody>

                    </table>

                    <div class="totales-container">

                        <div class="importe-letra">
                            <b>Importe con letra:</b><br>
                            ${variable}
                        </div>

                        <div class="totales">

                            <table>

                                <tr>
                                    <td>Subtotal</td>
                                    <td class="text-right">${variable}</td>
                                </tr>

                                <tr>
                                    <td>IVA 16%</td>
                                    <td class="text-right">${variable}</td>
                                </tr>

                                <tr class="total-final">
                                    <td>Total</td>
                                    <td class="text-right">${variable}</td>
                                </tr>

                            </table>

                        </div>

                    </div>

                    <div class="qr-section">

                        <div class="qr-box">
                            <img src=${logoAig}>
                        </div>

                        <div class="fiscal-data">

                            <table>

                                <tr>
                                    <td class="label">UUID:</td>
                                    <td>${variable}</td>
                                </tr>

                                <tr>
                                    <td class="label">Certificado SAT:</td>
                                    <td>${variable}</td>
                                </tr>

                                <tr>
                                    <td class="label">Certificado Emisor:</td>
                                    <td>${variable}</td>
                                </tr>

                                <tr>
                                    <td class="label">Fecha Certificación:</td>
                                    <td>${variable}</td>
                                </tr>

                                <tr>
                                    <td class="label">Forma Pago:</td>
                                    <td>${variable}</td>
                                </tr>

                                <tr>
                                    <td class="label">Método Pago:</td>
                                    <td>${variable}</td>
                                </tr>

                            </table>

                        </div>

                    </div>

                    <div class="sello-section">

                        <div class="sello-title">
                            SELLO DIGITAL DEL CFDI
                        </div>

                        <div class="sello-box">
                            ${variable}
                        </div>

                    </div>

                    <div class="sello-section">

                        <div class="sello-title">
                            SELLO DIGITAL DEL SAT
                        </div>

                        <div class="sello-box">
                            ${variable}
                        </div>

                    </div>

                    <div class="sello-section">

                        <div class="sello-title">
                            CADENA ORIGINAL DEL COMPLEMENTO DE CERTIFICACIÓN DIGITAL DEL SAT
                        </div>

                        <div class="sello-box">
                            ${variable}
                        </div>

                    </div>

                    <div class="footer">
                        Este documento es una representación impresa de un CFDI 4.0
                    </div>

                </div>

            </body>

            </html>`;  */

        const browser = await puppeteer.launch({
            executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',//nuevo
            headless: true,
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',//NUEVO
            ]
        });

        const page = await browser.newPage();
        await page.setContent('htmlTemplate', { 
            waitUntil: ['load', 'domcontentloaded', 'networkidle0'] as any
            //waitUntil: ['load', 'domcontentloaded'] //PRODUCCION
        });

        await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 800)));

        const pdfUint8Array = await page.pdf({
            format: 'letter',
            printBackground: true,
            margin: { top: 0, right: 0, bottom: 0, left: 0 }
        });

        const pdfBuffer = Buffer.from(pdfUint8Array);

        await browser.close();

        return pdfBuffer;

    }

    private imageToBase64 = async (filePath: string): Promise<string> => {
        try {
            // Opción 1: Mejor - Ruta relativa al proyecto (funciona en src y dist)
            const projectRoot = path.join(__dirname, '..', '..', '..'); // Sube 3 niveles desde dist
            const fullPath = path.join(projectRoot, filePath);
            
            // Opción 2: Si las imágenes están en src (ajusta según tu estructura)
            // const fullPath = path.join(__dirname, '../../../src', filePath.replace('./', ''));

            //console.log(`Intentando cargar: ${fullPath}`);

            const imageBuffer = await fs.promises.readFile(fullPath);
            const base64 = imageBuffer.toString('base64');
            
            //console.log(`✅ Imagen cargada: ${filePath}`);
            return `data:image/png;base64,${base64}`;
        } catch (error) {
            console.error(`❌ Error al cargar ${filePath}:`, error);
            throw error; // Para que veas claramente cuál imagen falla
        }
    }

    // Formatear fecha a dd/mm/aaaa
    private formatearFecha(fecha: string | Date): string {
        if (!fecha) return '';
        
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


