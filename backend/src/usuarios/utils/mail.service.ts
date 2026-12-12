import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { Resend } from 'resend';

@Injectable()
export class MailService {
  private resend: Resend;

  constructor() {
    this.resend = new Resend(process.env.RESEND_API_KEY);
  }

  //MANDA EL ENLACE PARA QUE EL USUARIO CAPTURE UNA NUEVA CONTRASEÑA (YA NO SE MANDA LA CONTRASEÑA POR CORREO)
  async sendEnlaceRecuperacion(
    email: string,
    enlace: string,
    minutosVigencia: number,
  ) {
    return this.enviarEnlacePassword(email, enlace, {
      asunto: 'Restablecer contraseña',
      titulo: 'Recuperación de contraseña',
      introduccion:
        'Recibimos una solicitud para restablecer la contraseña de tu cuenta. Da clic en el siguiente botón para crear una nueva contraseña.',
      boton: 'Restablecer contraseña',
      vigencia: `El enlace es válido por ${minutosVigencia} minutos y solo se puede usar una vez. Si no solicitaste este cambio, ignora este correo: tu contraseña no cambiará.`,
    });
  }

  //SEG-17: CUENTA NUEVA. YA NO SE MANDA LA CONTRASEÑA: EL USUARIO LA DEFINE CON EL ENLACE (ANTES sendCuentaCliente)
  async sendEnlaceCuentaNueva(
    email: string,
    enlace: string,
    horasVigencia: number,
  ) {
    return this.enviarEnlacePassword(email, enlace, {
      asunto: 'Bienvenido a SAC Seguros',
      titulo: 'Tu cuenta está lista',
      introduccion:
        'Se creó una cuenta para ti en el sistema de SAC Seguros. Da clic en el siguiente botón para definir tu contraseña; después podrás iniciar sesión con este correo.',
      boton: 'Definir mi contraseña',
      vigencia: `El enlace es válido por ${horasVigencia} horas y solo se puede usar una vez. Si vence, pide al personal de SAC que te lo reenvíe.`,
    });
  }

  private async enviarEnlacePassword(
    email: string,
    enlace: string,
    textos: {
      asunto: string;
      titulo: string;
      introduccion: string;
      boton: string;
      vigencia: string;
    },
  ) {
    const imgLogoSac =
      process.env.HOST_BACKEND_IMG_EMAIL + '/public/images/logoSac.png';

    try {
      const response = await this.resend.emails.send({
        from: 'SAC - Seguros <no-reply@sacseguros.cloud>',
        to: email,
        subject: textos.asunto,
        html: `
        <!DOCTYPE html>
        <html lang="es">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        </head>

        <body
          style="
            margin:0;
            padding:0;
            background-color:#f4f6f9;
            font-family:Arial, Helvetica, sans-serif;
          "
        >
          <table
            width="100%"
            cellpadding="0"
            cellspacing="0"
            border="0"
            style="padding:40px 0;"
          >
            <tr>
              <td align="center">

                <!-- CONTENEDOR PRINCIPAL -->
                <table
                  width="800"
                  cellpadding="0"
                  cellspacing="0"
                  border="0"
                  style="
                    width:800px;
                    max-width:800px;
                    background:#ffffff;
                    border-radius:16px;
                    overflow:hidden;
                    box-shadow:0 8px 12px rgba(0,0,0,0.08);
                  "
                >

                  <!-- ========================= -->
                  <!-- LOGO -->
                  <!-- ========================= -->
                  <tr>
                    <td
                      align="center"
                      style="
                        background:#ffffff;
                        padding:28px 20px 22px;
                      "
                    >
                        <img
                          src=${imgLogoSac}
                          alt="SAC Seguros"
                          width="260"
                          style="display:block; border:0; max-width:260px;"
                        >

                      <div
                        style="
                          width:260px;
                          height:70px;
                          margin:0 auto;
                          display:flex;
                          align-items:center;
                          justify-content:center;
                          color:#0b5fa5;
                          font-size:20px;
                          font-weight:bold;
                        "
                      >
                        <!-- ESPACIO RESERVADO PARA EL LOGO -->
                      </div>

                    </td>
                  </tr>


                  <!-- ========================= -->
                  <!-- BARRA AZUL + NARANJA -->
                  <!-- ========================= -->
                  <tr>
                    <td
                      style="
                        background:#0b5fa5;
                        padding:0;
                      "
                    >

                      <!-- Línea naranja de acento -->
                      <div
                        style="
                          height:5px;
                          background:#f47724;
                          line-height:5px;
                          font-size:0;
                        "
                      ></div>

                      <div
                        style="
                          padding:24px 20px;
                          text-align:center;
                        "
                      >
                        <p
                          style="
                            color:#ffffff;
                            margin:0;
                            font-size:21px;
                            font-weight:bold;
                          "
                        >
                          ${textos.titulo}
                        </p>

                        <p
                          style="
                            color:#dceaf5;
                            margin:8px 0 0;
                            font-size:14px;
                          "
                        >
                          Seguridad y acceso a tu cuenta
                        </p>
                      </div>

                    </td>
                  </tr>


                  <!-- ========================= -->
                  <!-- CONTENIDO -->
                  <!-- ========================= -->
                  <tr>
                    <td
                      style="
                        padding:40px 35px;
                      "
                    >

                      <p
                        style="
                          color:#333333;
                          font-size:17px;
                          line-height:26px;
                          margin:0 0 20px;
                        "
                      >
                        Hola,
                      </p>

                      <p
                        style="
                          color:#555555;
                          font-size:16px;
                          line-height:26px;
                          margin:0 0 25px;
                        "
                      >
                        ${textos.introduccion}
                      </p>


                      <!-- ========================= -->
                      <!-- BOTON DEL ENLACE -->
                      <!-- ========================= -->
                      <table
                        width="100%"
                        cellpadding="0"
                        cellspacing="0"
                        border="0"
                        style="margin:30px 0;"
                      >
                        <tr>
                          <td align="center">
                            <a
                              href="${enlace}"
                              target="_blank"
                              style="
                                display:inline-block;
                                background:#f47724;
                                color:#ffffff;
                                font-size:16px;
                                font-weight:bold;
                                text-decoration:none;
                                padding:15px 34px;
                                border-radius:10px;
                              "
                            >
                              ${textos.boton}
                            </a>
                          </td>
                        </tr>
                      </table>


                      <p
                        style="
                          color:#555555;
                          font-size:15px;
                          line-height:24px;
                          margin:0 0 15px;
                        "
                      >
                        ${textos.vigencia}
                      </p>

                      <p
                        style="
                          color:#888888;
                          font-size:12px;
                          line-height:20px;
                          margin:0;
                          word-break:break-all;
                        "
                      >
                        Si el botón no funciona, copia y pega este enlace en tu navegador:<br>
                        <a href="${enlace}" style="color:#0b5fa5;">${enlace}</a>
                      </p>


                      <!-- ========================= -->
                      <!-- ADVERTENCIA -->
                      <!-- ========================= -->
                      <table
                        width="100%"
                        cellpadding="0"
                        cellspacing="0"
                        border="0"
                        style="margin-top:35px;"
                      >
                        <tr>
                          <td
                            style="
                              background:#fff8f3;
                              border-left:5px solid #f47724;
                              border-radius:8px;
                              padding:17px 18px;
                            "
                          >

                            <p
                              style="
                                margin:0;
                                color:#795548;
                                font-size:14px;
                                line-height:22px;
                              "
                            >
                              <strong style="color:#f47724;">
                                Importante:
                              </strong>
                              Este correo fue generado automáticamente.
                              Por favor no respondas a este mensaje, ya que
                              este buzón no es monitoreado.
                            </p>

                          </td>
                        </tr>
                      </table>

                    </td>
                  </tr>


                  <!-- ========================= -->
                  <!-- FOOTER -->
                  <!-- ========================= -->
                  <tr>
                    <td
                      style="
                        background:#0b5fa5;
                        padding:24px 20px;
                        text-align:center;
                      "
                    >

                      <!-- Línea naranja -->
                      <div
                        style="
                          width:45px;
                          height:3px;
                          background:#f47724;
                          margin:0 auto 15px;
                        "
                      ></div>

                      <p
                        style="
                          color:#ffffff;
                          margin:0 0 6px;
                          font-size:14px;
                          font-weight:bold;
                        "
                      >
                        SAC Seguros y Asesoría al Comercio
                      </p>

                      <p
                        style="
                          color:#dceaf5;
                          margin:0;
                          font-size:12px;
                          line-height:20px;
                        "
                      >
                        © ${new Date().getFullYear()} SAC Seguros
                      </p>

                    </td>
                  </tr>

                </table>

              </td>
            </tr>
          </table>
        </body>
        </html>
        `,
      });

      //RESEND NO LANZA EXCEPCION CUANDO RECHAZA EL CORREO, REGRESA EL ERROR EN LA RESPUESTA
      if (response.error) {
        throw new Error(response.error.message);
      }

      return response;
    } catch (error) {
      console.error(error);

      throw new InternalServerErrorException('Error enviando correo');
    }
  }
}
