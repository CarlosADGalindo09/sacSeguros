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

  async sendPdfMail(email: string[], pdfBuffer: any,idTipoSolicitud:number) {

    const archivoUno = fs.readFileSync(
        path.join(process.cwd(), 'public', 'files', 'en_caso_siniestro.pdf')
    );

    const archivoDos = fs.readFileSync(
        path.join(process.cwd(), 'public', 'files', 'guia_buenas_practicas.pdf')
    );

    const imageSolicitudContenedor = process.env.HOST_BACKEND_IMG_EMAIL+'/public/images/image_certificado_contenedor.png'
    const imageSolicitudCarga = process.env.HOST_BACKEND_IMG_EMAIL+'/public/images/image_certificado_carga.jpeg'

    let htmlTemplate
    if(idTipoSolicitud==18018 || idTipoSolicitud==2){
        /* htmlTemplate=`
        <!DOCTYPE html>
            <html lang="es">
            <head>
            <meta charset="UTF-8">
            <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Certificado de Seguro de Carga</title>
            </head>

            <body style="margin:0;padding:0;background-color:#F4F7FA;font-family:Arial,Helvetica,sans-serif;">

            <table width="100%" border="0" cellspacing="0" cellpadding="0" bgcolor="#F4F7FA">
                <tr>
                    <td align="center" style="padding:20px 10px;">

                        <!-- CONTENEDOR PRINCIPAL -->
                        <table width="700" border="0" cellspacing="0" cellpadding="0" bgcolor="#FFFFFF" style="max-width:700px;">

                            <!-- BARRA SUPERIOR -->
                            <tr>
                                <td height="6" bgcolor="#FF8C00"></td>
                            </tr>

                            <!-- CABECERA -->
                            <tr>
                                <td bgcolor="#1DA1F2" align="center" style="padding:35px 30px;">

                                    <h1 style="
                                        margin:0;
                                        color:#FFFFFF;
                                        font-size:28px;
                                        font-weight:bold;
                                        font-family:Arial,Helvetica,sans-serif;
                                        line-height:34px;">
                                        CERTIFICADO DE SEGURO DE CONTENEDOR
                                    </h1>

                                    <p style="
                                        margin:12px 0 0 0;
                                        color:#EAF7FF;
                                        font-size:15px;
                                        line-height:22px;
                                        font-family:Arial,Helvetica,sans-serif;">
                                        Protección y seguridad para sus operaciones logísticas
                                    </p>

                                </td>
                            </tr>

                            <!-- CONTENIDO -->
                            <tr>
                                <td style="padding:40px 35px;">

                                    <p style="
                                        margin:0 0 20px 0;
                                        color:#333333;
                                        font-size:15px;
                                        line-height:24px;">
                                        Buen día,
                                    </p>

                                    <p style="
                                        margin:0 0 25px 0;
                                        color:#555555;
                                        font-size:15px;
                                        line-height:24px;">
                                        Sírvete encontrar el
                                        <strong>certificado solicitado</strong>,
                                        así como la información correspondiente al
                                        <strong>seguro de contenedor</strong>.
                                    </p>

                                    <!-- ESPACIO -->
                                    <table width="100%" border="0" cellspacing="0" cellpadding="0">
                                        <tr><td height="30"></td></tr>
                                    </table>

                                    <!-- AVISO IMPORTANTE -->
                                    <table width="100%" border="0" cellspacing="0" cellpadding="0" bgcolor="#FFF4E8">
                                        <tr>
                                            <td style="
                                                padding:20px;
                                                border-left:5px solid #FF8C00;">

                                                <strong style="
                                                    color:#E67E22;
                                                    font-size:16px;">
                                                    IMPORTANTE
                                                </strong>

                                                <p style="
                                                    margin:12px 0 0 0;
                                                    color:#555555;
                                                    font-size:15px;
                                                    line-height:24px;">
                                                    Favor de revisar cuidadosamente que todos los datos contenidos en el certificado sean correctos.
                                                    En caso de detectar alguna inconsistencia, agradeceremos notificarlo a la brevedad para realizar las correcciones correspondientes.
                                                </p>

                                            </td>
                                        </tr>
                                    </table>

                                    <!-- ESPACIO -->
                                    <table width="100%" border="0" cellspacing="0" cellpadding="0">
                                        <tr><td height="35"></td></tr>
                                    </table>

                                    <!-- ESPACIO -->
                                    <table width="100%" border="0" cellspacing="0" cellpadding="0">
                                        <tr><td height="35"></td></tr>
                                    </table>

                                    <p style="
                                        margin:0;
                                        color:#555555;
                                        font-size:15px;
                                        line-height:24px;">
                                        Quedamos atentos a cualquier comentario o aclaración.
                                    </p>

                                    <p style="
                                        margin:25px 0 0 0;
                                        color:#333333;
                                        font-size:15px;
                                        line-height:24px;">
                                        Saludos cordiales.
                                    </p>

                                </td>
                            </tr>

                            <!-- FOOTER -->
                            <tr>
                                <td bgcolor="#1DA1F2" align="center" style="padding:25px;">

                                    <p style="
                                        margin:0;
                                        color:#FFFFFF;
                                        font-size:16px;
                                        font-weight:bold;
                                        line-height:24px;">
                                        Departamento de Seguros y Gestión de Riesgos
                                    </p>

                                    <p style="
                                        margin:8px 0 0 0;
                                        color:#DFF3FF;
                                        font-size:13px;
                                        line-height:20px;">
                                        Seguridad • Confianza • Logística
                                    </p>

                                </td>
                            </tr>

                            <!-- BARRA INFERIOR -->
                            <tr>
                                <td height="6" bgcolor="#FF8C00"></td>
                            </tr>

                        </table>

                    </td>
                </tr>
            </table>

            </body>
            </html>` */
    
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
        /* htmlTemplate=`
            <!DOCTYPE html>
            <html lang="es">
            <head>
            <meta charset="UTF-8">
            <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Certificado de Seguro de Carga</title>
            </head>

            <body style="margin:0;padding:0;background-color:#F4F7FA;font-family:Arial,Helvetica,sans-serif;">

            <table width="100%" border="0" cellspacing="0" cellpadding="0" bgcolor="#F4F7FA">
                <tr>
                    <td align="center" style="padding:20px 10px;">

                        <!-- CONTENEDOR PRINCIPAL -->
                        <table width="700" border="0" cellspacing="0" cellpadding="0" bgcolor="#FFFFFF" style="max-width:700px;">

                            <!-- BARRA SUPERIOR -->
                            <tr>
                                <td height="6" bgcolor="#FF8C00"></td>
                            </tr>

                            <!-- CABECERA -->
                            <tr>
                                <td bgcolor="#1DA1F2" align="center" style="padding:35px 30px;">

                                    <h1 style="
                                        margin:0;
                                        color:#FFFFFF;
                                        font-size:28px;
                                        font-weight:bold;
                                        font-family:Arial,Helvetica,sans-serif;
                                        line-height:34px;">
                                        CERTIFICADO DE SEGURO DE CARGA
                                    </h1>

                                    <p style="
                                        margin:12px 0 0 0;
                                        color:#EAF7FF;
                                        font-size:15px;
                                        line-height:22px;
                                        font-family:Arial,Helvetica,sans-serif;">
                                        Protección y seguridad para sus operaciones logísticas
                                    </p>

                                </td>
                            </tr>

                            <!-- CONTENIDO -->
                            <tr>
                                <td style="padding:40px 35px;">

                                    <p style="
                                        margin:0 0 20px 0;
                                        color:#333333;
                                        font-size:15px;
                                        line-height:24px;">
                                        Buen día,
                                    </p>

                                    <p style="
                                        margin:0 0 25px 0;
                                        color:#555555;
                                        font-size:15px;
                                        line-height:24px;">
                                        Sírvete encontrar el
                                        <strong>certificado solicitado</strong>,
                                        así como la información correspondiente al
                                        <strong>seguro de carga</strong>.
                                    </p>

                                    <!-- TITULO SECCION -->
                                    <table width="100%" border="0" cellspacing="0" cellpadding="0">
                                        <tr>
                                            <td bgcolor="#EAF7FF" style="
                                                padding:15px;
                                                border-left:5px solid #1DA1F2;">

                                                <strong style="
                                                    color:#1DA1F2;
                                                    font-size:16px;">
                                                    Información Importante para la Cobertura
                                                </strong>

                                            </td>
                                        </tr>
                                    </table>

                                    <!-- ESPACIO -->
                                    <table width="100%" border="0" cellspacing="0" cellpadding="0">
                                        <tr><td height="20"></td></tr>
                                    </table>


                                    <p style="
                                        margin:0 0 25px 0;
                                        color:#555555;
                                        font-size:15px;
                                        line-height:24px;">
                                        Con la finalidad de que nuestros clientes cuenten con la mayor información para que sus cargas vayan bien aseguradas es importante mencionar:.
                                    </p>


                                    <!-- ESPACIO -->
                                    <table width="100%" border="0" cellspacing="0" cellpadding="0">
                                        <tr><td height="20"></td></tr>
                                    </table>

                                    <!-- LISTA -->
                                    <table width="100%" border="0" cellspacing="0" cellpadding="0">

                                        <tr>
                                            <td valign="top" width="20" style="color:#FF8C00;font-size:18px;">■</td>
                                            <td style="padding-bottom:15px;color:#555555;font-size:15px;line-height:24px;">
                                                Las unidades que realicen los viajes deberán ser modelos con una antigüedad menor a 29 años.
                                            </td>
                                        </tr>

                                        <tr>
                                            <td valign="top" width="20" style="color:#FF8C00;font-size:18px;">■</td>
                                            <td style="padding-bottom:15px;color:#555555;font-size:15px;line-height:24px;">
                                                Es indispensable contar con GPS activo y monitoreo constante durante todo el trayecto, con reportes cada 15 minutos.
                                            </td>
                                        </tr>

                                        <tr>
                                            <td valign="top" width="20" style="color:#FF8C00;font-size:18px;">■</td>
                                            <td style="padding-bottom:15px;color:#555555;font-size:15px;line-height:24px;">
                                                Las paradas deberán realizarse exclusivamente en lugares autorizados por la SICT, tales como paradores seguros o áreas designadas en estaciones de servicio.
                                            </td>
                                        </tr>

                                        <tr>
                                            <td valign="top" width="20" style="color:#FF8C00;font-size:18px;">■</td>
                                            <td style="padding-bottom:15px;color:#555555;font-size:15px;line-height:24px;">
                                                La unidad no podrá realizar paradas dentro de los primeros 100 kilómetros posteriores al inicio de la ruta.
                                            </td>
                                        </tr>

                                        <tr>
                                            <td valign="top" width="20" style="color:#FF8C00;font-size:18px;">■</td>
                                            <td style="color:#555555;font-size:15px;line-height:24px;">
                                                Se deberá contar con un plan de reacción y seguir los protocolos establecidos en caso de siniestro.
                                            </td>
                                        </tr>

                                    </table>

                                    <!-- ESPACIO -->
                                    <table width="100%" border="0" cellspacing="0" cellpadding="0">
                                        <tr><td height="30"></td></tr>
                                    </table>

                                    <!-- AVISO IMPORTANTE -->
                                    <table width="100%" border="0" cellspacing="0" cellpadding="0" bgcolor="#FFF4E8">
                                        <tr>
                                            <td style="
                                                padding:20px;
                                                border-left:5px solid #FF8C00;">

                                                <strong style="
                                                    color:#E67E22;
                                                    font-size:16px;">
                                                    IMPORTANTE
                                                </strong>

                                                <p style="
                                                    margin:12px 0 0 0;
                                                    color:#555555;
                                                    font-size:15px;
                                                    line-height:24px;">
                                                    Favor de revisar cuidadosamente que todos los datos contenidos en el certificado sean correctos.
                                                    En caso de detectar alguna inconsistencia, agradeceremos notificarlo a la brevedad para realizar las correcciones correspondientes.
                                                </p>

                                            </td>
                                        </tr>
                                    </table>

                                    <!-- ESPACIO -->
                                    <table width="100%" border="0" cellspacing="0" cellpadding="0">
                                        <tr><td height="35"></td></tr>
                                    </table>

                                    <!-- IMAGEN -->
                                    <table width="100%" border="0" cellspacing="0" cellpadding="0">
                                        <tr>
                                            <td align="center">

                                                <img
                                                    src=${imageSolicitudCarga}
                                                    alt="Seguro de Carga"
                                                    width="630"
                                                    border="0"
                                                    style="
                                                        display:block;
                                                        width:100%;
                                                        max-width:630px;
                                                        height:auto;">

                                            </td>
                                        </tr>
                                    </table>

                                    <!-- ESPACIO -->
                                    <table width="100%" border="0" cellspacing="0" cellpadding="0">
                                        <tr><td height="35"></td></tr>
                                    </table>

                                    <p style="
                                        margin:0;
                                        color:#555555;
                                        font-size:15px;
                                        line-height:24px;">
                                        Quedamos atentos a cualquier comentario o aclaración.
                                    </p>

                                    <p style="
                                        margin:25px 0 0 0;
                                        color:#333333;
                                        font-size:15px;
                                        line-height:24px;">
                                        Saludos cordiales.
                                    </p>

                                </td>
                            </tr>

                            <!-- FOOTER -->
                            <tr>
                                <td bgcolor="#1DA1F2" align="center" style="padding:25px;">

                                    <p style="
                                        margin:0;
                                        color:#FFFFFF;
                                        font-size:16px;
                                        font-weight:bold;
                                        line-height:24px;">
                                        Departamento de Seguros y Gestión de Riesgos
                                    </p>

                                    <p style="
                                        margin:8px 0 0 0;
                                        color:#DFF3FF;
                                        font-size:13px;
                                        line-height:20px;">
                                        Seguridad • Confianza • Logística
                                    </p>

                                </td>
                            </tr>

                            <!-- BARRA INFERIOR -->
                            <tr>
                                <td height="6" bgcolor="#FF8C00"></td>
                            </tr>

                        </table>

                    </td>
                </tr>
            </table>

            </body>
            </html>
        ` */
    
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
        from: 'Envio de certificado de seguro <no-reply@sacseguros.cloud>',
        to:email,
        subject: 'Envio de certificado de seguro',
        html: htmlTemplate,
        attachments: [
        {
          filename: pdfBuffer.originalname,
          content: pdfBuffer.buffer,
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