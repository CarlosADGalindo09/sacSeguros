import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { Resend } from 'resend';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class SendMailService {
  private resend: Resend;

  constructor() {
    this.resend = new Resend(process.env.RESEND_API_KEY)
  }

  async sendPdfMail(
    email: string[],
    pdfBuffer: Buffer,
    filename: string,
    idTipoSolicitud: number,
  ) {

    const archivoUno = fs.readFileSync(
        path.join(process.cwd(), 'public', 'files', 'en_caso_siniestro.pdf')
    );

    const archivoDos = fs.readFileSync(
        path.join(process.cwd(), 'public', 'files', 'guia_buenas_practicas.pdf')
    );

    const imageSolicitudContenedor = process.env.HOST_BACKEND_IMG_EMAIL+'/public/images/image_certificado_contenedor.png'
    const imageSolicitudCarga = process.env.HOST_BACKEND_IMG_EMAIL+'/public/images/image_certificado_carga.jpeg'

    let htmlTemplate
    if(idTipoSolicitud==18018){
            
        htmlTemplate=`
        <!DOCTYPE html>
        <html lang="es">
        <head>
        <meta charset="UTF-8" />
        <style>
            body{
            margin:0;
            padding:0;
            background:#f5f5f5;
            font-family:Arial, Helvetica, sans-serif;
            }

            .container{
            max-width:800px;
            margin:20px auto;
            background:#ffffff;
            border-radius:10px;
            overflow:hidden;
            }

            img{
            width:100%;
            display:block;
            }
        </style>
        </head>
        <body>

        <div class="container">
            <img
            src=${imageSolicitudContenedor}
            alt="Certificado de Seguro"
            />
        </div>

        </body>
        </html>
        `
    }else{
        
        htmlTemplate=`
        <!DOCTYPE html>
        <html lang="es">
        <head>
        <meta charset="UTF-8" />
        <style>
            body{
            margin:0;
            padding:0;
            background:#f5f5f5;
            font-family:Arial, Helvetica, sans-serif;
            }

            .container{
            max-width:800px;
            margin:20px auto;
            background:#ffffff;
            border-radius:10px;
            overflow:hidden;
            }

            img{
            width:100%;
            display:block;
            }
        </style>
        </head>
        <body>

        <div class="container">
            <img
            src=${imageSolicitudCarga}
            alt="Certificado de Seguro"
            />
        </div>

        </body>
        </html>
        `
    }

    try {
      const response = await this.resend.emails.send({
        from: 'SAC - Seguros <no-reply@sacseguros.cloud>',
        to:email,
        subject: 'Envio de certificado de seguro',
        html: htmlTemplate,
        attachments: [
        {
          filename: filename,
          content: pdfBuffer,
          contentType: 'application/pdf',
        },
        {
        filename: 'en_caso_siniestro.pdf',
        content: archivoUno,
        contentType: 'application/pdf',
        },
        {
        filename: 'guia_buenas_practicas.pdf',
        content: archivoDos,
        contentType: 'application/pdf',
        },
      ],
      });

      return response;
    } catch (error) {
      console.error(error);

      throw new InternalServerErrorException(
        'Error enviando correo',
      );
    }
  }

}