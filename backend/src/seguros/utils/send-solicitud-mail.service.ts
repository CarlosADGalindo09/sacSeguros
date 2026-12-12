import { escaparHtml } from '../../cotizaciones/utils/plantilla-cotizacion-carga';
import { registrarEnvio, errorDeEnvio } from '../../utils/respuesta-resend';
import { Injectable } from '@nestjs/common';
import { Resend } from 'resend';

@Injectable()
export class SendSolicitudMailService {
  private resend: Resend;

  constructor() {
    this.resend = new Resend(process.env.RESEND_API_KEY);
  }

  async sendSolicitudMail(seguro: any) {
    let tipoSolicitud;
    if (seguro.idTipoSolicitudSeg == 18018) {
      tipoSolicitud = 'Contenedor';
    } else {
      tipoSolicitud = 'Carga';
    }

    const htmlTemplate = `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Solicitud de ${tipoSolicitud} </title>
</head>
<body style="margin:0;padding:0;background:#f4f7fb;font-family:Arial,Helvetica,sans-serif;">

    <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f7fb;padding:40px 20px;">
        <tr>
            <td align="center">

                <table width="650" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 8px 25px rgba(0,0,0,.08);">

                    <!-- Encabezado -->
                    <tr>
                        <td style="background:#005897;padding:30px;text-align:center;">
                            <h1 style="margin:0;color:#ffffff;font-size:28px;font-weight:bold;">
                                Solicitud de ${tipoSolicitud} 
                            </h1>
                            <p style="margin:10px 0 0;color:#dbefff;font-size:16px;">
                                Se ha generado una nueva solicitud.
                            </p>
                        </td>
                    </tr>

                    <!-- Barra naranja -->
                    <tr>
                        <td style="height:6px;background:#F58220;"></td>
                    </tr>

                    <!-- Contenido -->
                    <tr>
                        <td style="padding:40px;">

                            <h2 style="margin-top:0;color:#005897;font-size:24px;">
                                Has recibido una solicitud de ${tipoSolicitud}
                            </h2>

                            <p style="color:#555555;font-size:16px;line-height:1.6;margin-bottom:30px;">
                                Se ha registrado una nueva solicitud de ${tipoSolicitud} con la siguiente información:
                            </p>

                            <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">

                                <tr>
                                    <td style="padding:15px;border-bottom:1px solid #ececec;width:180px;font-weight:bold;color:#005897;">
                                        Cliente
                                    </td>
                                    <td style="padding:15px;border-bottom:1px solid #ececec;color:#333333;">
                                        ${escaparHtml(String(seguro.nomCliente ?? ''))}
                                    </td>
                                </tr>

                                <tr style="background:#fafafa;">
                                    <td style="padding:15px;border-bottom:1px solid #ececec;font-weight:bold;color:#005897;">
                                        Cliente Base
                                    </td>
                                    <td style="padding:15px;border-bottom:1px solid #ececec;color:#333333;">
                                        ${escaparHtml(String(seguro.nomClienteBase ?? ''))}
                                    </td>
                                </tr>

                                <tr>
                                    <td style="padding:15px;border-bottom:1px solid #ececec;font-weight:bold;color:#005897;">
                                        Documento
                                    </td>
                                    <td style="padding:15px;border-bottom:1px solid #ececec;color:#333333;">
                                        ${escaparHtml(String(seguro.numGuiaSeg ?? ''))}
                                    </td>
                                </tr>

                                <tr style="background:#fafafa;">
                                    <td style="padding:15px;font-weight:bold;color:#005897;">
                                        Beneficiario
                                    </td>
                                    <td style="padding:15px;color:#333333;">
                                        ${escaparHtml(String(seguro.nomBeneficiario ?? ''))}
                                    </td>
                                </tr>

                            </table>

                            <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:35px;">
                                <tr>
                                    <td style="background:#fff7ef;border-left:5px solid #F58220;padding:18px;">
                                        <strong style="color:#F58220;font-size:15px;">
                                            Información
                                        </strong>
                                        <p style="margin:8px 0 0;color:#666666;font-size:14px;line-height:1.6;">
                                            Favor de revisar la solicitud y continuar con el proceso correspondiente.
                                        </p>
                                    </td>
                                </tr>
                            </table>

                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="background:#005897;padding:25px;text-align:center;">

                            <p style="margin:0;color:#ffffff;font-size:14px;font-weight:bold;">
                                Sistema de Gestión
                            </p>

                            <p style="margin:8px 0 0;color:#c7e4ff;font-size:12px;">
                                Este es un correo generado automáticamente, por favor no responda a este mensaje.
                            </p>

                        </td>
                    </tr>

                </table>

            </td>
        </tr>
    </table>

</body>
</html>
`;

    try {
      const response = await this.resend.emails.send({
        from: 'Sac - Seguros <no-reply@sacseguros.cloud>',
        to: String(process.env.EMAIL_PERSONAL_SAC),
        subject: 'Notificaciones SAC seguros',
        html: htmlTemplate,
        /* attachments: [
        {
          filename: pdfBuffer.originalname,
          content: pdfBuffer.buffer,
          contentType: 'application/pdf',
        },
      ], */
      });

      return registrarEnvio(response, 'la notificación de solicitud');
    } catch (error) {
      throw errorDeEnvio(error);
    }
  }
}
