import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { Resend } from 'resend';

//RENGLON DEL ESTADO DE CUENTA (UNA FACTURA PENDIENTE DE PAGO)
export interface FacturaEstadoCuenta {
  factura: string;
  fechaFactura: string;
  nomCliente: string;
  //VENCIDA O POR VENCER
  observacion: string;
  fechaLimite: string;
  restaF: number | string;
}

//EVITA QUE UN DATO DE LA BD ROMPA O INYECTE HTML EN EL CORREO
const escaparHtml = (valor: unknown): string =>
  String(valor ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

@Injectable()
export class SendMailCuentasVencidad {
  private resend: Resend;

  constructor() {
    this.resend = new Resend(process.env.RESEND_API_KEY);
  }

  //ENVIA EL ESTADO DE CUENTA (FACTURAS PENDIENTES DE PAGO) A LOS CORREOS INDICADOS
  async sendMailCuentasVencidas(
    facturas: FacturaEstadoCuenta[],
    destinatarios: string[],
  ) {
    const imageLogoSac =
      process.env.HOST_BACKEND_IMG_EMAIL + '/public/images/logoSac.png';

    const total = facturas.reduce(
      (acumulado, factura) => acumulado + Number(factura.restaF),
      0,
    );

    const formatoPesos = (importe: number | string): string => {
      return new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'MXN',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(Number(importe));
    };

    const htmlTemplate = `
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">

            <title>Facturas pendientes de pago</title>
        </head>

        <body style="margin:0; padding:0; background-color:#f4f6f8; font-family:Arial, Helvetica, sans-serif; color:#333333;">

            <!-- CONTENEDOR PRINCIPAL -->
            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f4f6f8; margin:0; padding:25px 0;">
                <tr>
                    <td align="center">

                        <!-- CONTENEDOR DEL CORREO -->
                        <table width="700" cellpadding="0" cellspacing="0" border="0"
                            style="width:700px; max-width:700px; background-color:#ffffff; border:1px solid #e5e7eb;">

                            <!-- LOGO -->
                            <tr>
                                <td align="center" style="padding:30px 30px 20px 30px;">

                                    <!--
                                        Reemplaza la URL por la ubicación real de tu logo.
                                        Para máxima compatibilidad puedes utilizar una imagen
                                        alojada públicamente en tu servidor.
                                    -->
                                    <img
                                        src=${imageLogoSac}
                                        alt="SAC Seguros"
                                        width="220"
                                        style="display:block; width:220px; max-width:100%; height:auto; border:0; outline:none; text-decoration:none;"
                                    >

                                </td>
                            </tr>

                            <!-- LÍNEA SUPERIOR -->
                            <tr>
                                <td style="padding:0 30px;">
                                    <table width="100%" cellpadding="0" cellspacing="0" border="0">
                                        <tr>
                                            <td style="height:4px; background-color:#f47224; font-size:0; line-height:0;">
                                                &nbsp;
                                            </td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>

                            <!-- CONTENIDO -->
                            <tr>
                                <td style="padding:30px;">

                                    <!-- SALUDO -->
                                    <p style="margin:0 0 18px 0; font-size:16px; line-height:26px; color:#333333;">
                                        Hola, <strong>Buen día.</strong>
                                    </p>

                                    <p style="margin:0 0 25px 0; font-size:16px; line-height:26px; color:#333333;">
                                        Envío relación de <strong style="color:#f47224;">facturas pendientes de pago</strong>,
                                        favor de mandar <strong style="color:#f47224;">copia del comprobante de pago</strong>.
                                        De antemano, muchas gracias.
                                    </p>

                                    <!-- TÍTULO TABLA -->
                                    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:12px;">
                                        <tr>
                                            <td style="font-size:17px; font-weight:bold; color:#005897; padding-bottom:8px;">
                                                Facturas pendientes
                                            </td>
                                        </tr>
                                    </table>

                                    <!-- TABLA DE FACTURAS -->
                                    <table width="100%" cellpadding="0" cellspacing="0" border="0"
                                        style="border-collapse:collapse; width:100%;">

                                        <!-- ENCABEZADOS -->
                                        <tr>

                                            <th align="left"
                                                style="background-color:#005897; color:#ffffff; padding:10px 7px; font-size:11px; border:1px solid #d9dee3;">
                                                FACTURA
                                            </th>

                                            <th align="left"
                                                style="background-color:#005897; color:#ffffff; padding:10px 7px; font-size:11px; border:1px solid #d9dee3;">
                                                FECHA FACTURA
                                            </th>

                                            <th align="left"
                                                style="background-color:#005897; color:#ffffff; padding:10px 7px; font-size:11px; border:1px solid #d9dee3;">
                                                CLIENTE
                                            </th>

                                            <th align="left"
                                                style="background-color:#005897; color:#ffffff; padding:10px 7px; font-size:11px; border:1px solid #d9dee3;">
                                                OBSERVACIÓN
                                            </th>

                                            <th align="left"
                                                style="background-color:#005897; color:#ffffff; padding:10px 7px; font-size:11px; border:1px solid #d9dee3;">
                                                FECHA LÍMITE
                                            </th>

                                            <th align="right"
                                                style="background-color:#005897; color:#ffffff; padding:10px 7px; font-size:11px; border:1px solid #d9dee3;">
                                                SUBTOTAL
                                            </th>

                                            <th align="right"
                                                style="background-color:#005897; color:#ffffff; padding:10px 7px; font-size:11px; border:1px solid #d9dee3;">
                                                IVA
                                            </th>

                                            <th align="right"
                                                style="background-color:#005897; color:#ffffff; padding:10px 7px; font-size:11px; border:1px solid #d9dee3;">
                                                TOTAL
                                            </th>

                                        </tr>

                                        <!--
                                            ESTE BLOQUE SE DEBE REPETIR POR CADA FACTURA
                                        -->
                                        ${facturas
                                          .map(
                                            (factura) => `
                                                <tr>
                                                    <td style="padding:8px 7px; font-size:12px; border:1px solid #d9dee3;">${escaparHtml(factura.factura)}</td>
                                                    <td style="padding:8px 7px; font-size:12px; border:1px solid #d9dee3;">${escaparHtml(factura.fechaFactura)}</td>
                                                    <td style="padding:8px 7px; font-size:12px; border:1px solid #d9dee3;">${escaparHtml(factura.nomCliente)}</td>
                                                    <td style="padding:8px 7px; font-size:12px; border:1px solid #d9dee3; font-weight:bold; color:${factura.observacion === 'VENCIDA' ? '#dc2626' : '#005897'};">${escaparHtml(factura.observacion)}</td>
                                                    <td style="padding:8px 7px; font-size:12px; border:1px solid #d9dee3;">${escaparHtml(factura.fechaLimite)}</td>
                                                    <td align="right" style="padding:8px 7px; font-size:12px; border:1px solid #d9dee3; white-space:nowrap;">${formatoPesos(Number(factura.restaF) / 1.16)}</td>
                                                    <td align="right" style="padding:8px 7px; font-size:12px; border:1px solid #d9dee3; white-space:nowrap;">${formatoPesos(Number(factura.restaF) - Number(factura.restaF) / 1.16)}</td>
                                                    <td align="right" style="padding:8px 7px; font-size:12px; border:1px solid #d9dee3; white-space:nowrap;">${formatoPesos(factura.restaF)}</td>
                                                </tr>
                                            `,
                                          )
                                          .join('')}

                                        <!-- TOTAL GENERAL -->
                                        <tr>

                                            <td colspan="7"
                                                align="right"
                                                style="padding:13px 10px; background-color:#f3f6f9; border:1px solid #d9dee3; font-size:13px; font-weight:bold; color:#005897;">
                                                TOTAL PENDIENTE:
                                            </td>

                                            <td align="right"
                                                style="padding:13px 10px; background-color:#fff4ed; border:1px solid #d9dee3; font-size:14px; font-weight:bold; color:#f47224; white-space:nowrap;">
                                                ${formatoPesos(total)}
                                            </td>

                                        </tr>

                                    </table>

                                    <!-- ESPACIO -->
                                    <table width="100%" cellpadding="0" cellspacing="0" border="0">
                                        <tr>
                                            <td height="28" style="font-size:0; line-height:0;">
                                                &nbsp;
                                            </td>
                                        </tr>
                                    </table>

                                    <!-- AVISO IMPORTANTE -->
                                    <table width="100%" cellpadding="0" cellspacing="0" border="0"
                                        style="background-color:#f8fafc; border-left:4px solid #f47224;">

                                        <tr>
                                            <td style="padding:18px 20px;">

                                                <p style="margin:0; font-size:15px; line-height:24px; color:#333333;">

                                                    <strong style="color:#005897;">
                                                        Estimados clientes:
                                                    </strong>

                                                    <br><br>

                                                    Les solicitamos de favor que al momento de hacer sus
                                                    <strong style="color:#f47224;">
                                                        pagos
                                                    </strong>
                                                    pongan como referencia el
                                                    <strong>
                                                        número de factura(s) que están pagando
                                                    </strong>
                                                    o, en su defecto, nos envíen el
                                                    <strong style="color:#f47224;">
                                                        comprobante de pago
                                                    </strong>,
                                                    para su
                                                    <strong>
                                                        correcta aplicación y rápida identificación
                                                    </strong>.

                                                    <br><br>

                                                    Les agradecemos de antemano su
                                                    <strong>
                                                        apoyo y comprensión.
                                                    </strong>

                                                </p>

                                            </td>
                                        </tr>

                                    </table>

                                    <!-- DESPEDIDA -->
                                    <p style="margin:25px 0 0 0; font-size:15px; line-height:24px; color:#333333;">
                                        <strong>Saludos.</strong>
                                    </p>

                                </td>
                            </tr>

                            <!-- FOOTER -->
                            <tr>
                                <td style="background-color:#005897; padding:18px 30px;">

                                    <p style="margin:0; text-align:center; font-size:12px; line-height:18px; color:#ffffff;">
                                        Este correo fue enviado desde el sistema SAC Seguros.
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

    let response: Awaited<ReturnType<Resend['emails']['send']>>;
    try {
      response = await this.resend.emails.send({
        from: 'Sac - Seguros <no-reply@sacseguros.cloud>',
        to: destinatarios,
        subject: 'ESTADO DE CUENTA',
        html: htmlTemplate,
      });
    } catch (error) {
      console.error(error);

      throw new InternalServerErrorException('Error enviando correo');
    }

    //RESEND NO LANZA EXCEPCION CUANDO RECHAZA EL CORREO, REGRESA EL ERROR EN LA RESPUESTA
    if (response.error) {
      console.error(response.error);
      //SEG-20: EL TEXTO DE RESEND QUEDA EN EL REGISTRO, NO EN LA RESPUESTA
      throw new InternalServerErrorException('Error enviando correo');
    }

    return response.data;
  }
}
