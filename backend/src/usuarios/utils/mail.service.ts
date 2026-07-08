import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { Resend } from 'resend';

@Injectable()
export class MailService {
  private resend: Resend;

  constructor() {
    this.resend = new Resend(process.env.RESEND_API_KEY)
  }

  async sendNewPassword(email: string, password: string) {
    try {
      const response = await this.resend.emails.send({
        from: 'Restablecer contraseña <no-reply@sacseguros.cloud>',
        to:email,
        subject: 'Tu nueva contraseña',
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
              style="padding:40px 0;"
            >
              <tr>
                <td align="center">

                  <table
                    width="600"
                    cellpadding="0"
                    cellspacing="0"
                    style="
                      background:#ffffff;
                      border-radius:16px;
                      overflow:hidden;
                      box-shadow:0 4px 12px rgba(0,0,0,0.1);
                    "
                  >

                    <!-- HEADER -->
                    <tr>
                      <td
                        align="center"
                        style="
                          background:#0b5fa5;
                          padding:30px 20px;
                        "
                      >
                        <p
                          style="
                            color:#ffffff;
                            margin:0;
                            font-size:20px;
                          "
                        >
                          SAC Seguros
                        </p>
                      </td>
                    </tr>

                    <!-- CONTENT -->
                    <tr>
                      <td style="padding:40px 35px;">

                        <h1
                          style="
                            color:#0b5fa5;
                            margin:0 0 20px;
                            font-size:28px;
                          "
                        >
                          Recuperación de contraseña
                        </h1>

                        <p
                          style="
                            color:#555;
                            font-size:16px;
                            line-height:26px;
                            margin-bottom:25px;
                          "
                        >
                          Hola,
                          hemos generado una nueva contraseña temporal para tu cuenta.
                        </p>

                        <!-- PASSWORD BOX -->
                        <div
                          style="
                            background:linear-gradient(135deg,#f9a825,#f57c00);
                            padding:22px;
                            border-radius:12px;
                            text-align:center;
                            margin:30px 0;
                          "
                        >
                          <span
                            style="
                              color:#000;
                              font-size:32px;
                              font-weight:bold;
                              letter-spacing:4px;
                            "
                          >
                            ${password}
                          </span>
                        </div>

                        <p
                          style="
                            color:#555;
                            font-size:15px;
                            line-height:24px;
                          "
                        >
                          Por seguridad, te recomendamos cambiar esta contraseña
                          después de iniciar sesión.
                        </p>

                        <!-- WARNING -->
                        <div
                          style="
                            margin-top:35px;
                            background:#fff4e5;
                            border-left:5px solid #ff9800;
                            padding:18px;
                            border-radius:8px;
                          "
                        >
                          <p
                            style="
                              margin:0;
                              color:#8a5a00;
                              font-size:14px;
                              line-height:22px;
                            "
                          >
                            ⚠️ Este correo fue generado automáticamente.
                            Por favor NO respondas a este mensaje, ya que
                            este buzón no es monitoreado.
                          </p>
                        </div>

                      </td>
                    </tr>

                    <!-- FOOTER -->
                    <tr>
                      <td
                        align="center"
                        style="
                          background:#0b5fa5;
                          padding:20px;
                        "
                      >
                        <p
                          style="
                            color:#ffffff;
                            margin:0;
                            font-size:13px;
                          "
                        >
                          © ${new Date().getFullYear()} SAC Seguros y Asesoría al Comercio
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

      return response;
    } catch (error) {
      console.error(error);

      throw new InternalServerErrorException(
        'Error enviando correo',
      );
    }
  }

  async sendCuentaCliente(email: string, password: string) {
    try {
      const response = await this.resend.emails.send({
        from: 'Credenciales SAC Seguros <no-reply@sacseguros.cloud>',
        to:email,
        subject: 'Credenciales',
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
              style="padding:40px 0;"
            >
              <tr>
                <td align="center">

                  <table
                    width="600"
                    cellpadding="0"
                    cellspacing="0"
                    style="
                      background:#ffffff;
                      border-radius:16px;
                      overflow:hidden;
                      box-shadow:0 4px 12px rgba(0,0,0,0.1);
                    "
                  >

                    <!-- HEADER -->
                    <tr>
                      <td
                        align="center"
                        style="
                          background:#0b5fa5;
                          padding:30px 20px;
                        "
                      >
                        <p
                          style="
                            color:#ffffff;
                            margin:0;
                            font-size:20px;
                          "
                        >
                          SAC Seguros
                        </p>
                      </td>
                    </tr>

                    <!-- CONTENT -->
                    <tr>
                      <td style="padding:40px 35px;">

                        <h1
                          style="
                            color:#0b5fa5;
                            margin:0 0 20px;
                            font-size:28px;
                          "
                        >
                          Envio de cuenta SAC Seguros
                        </h1>

                        <p
                          style="
                            color:#555;
                            font-size:16px;
                            line-height:26px;
                            margin-bottom:25px;
                          "
                        >
                          Hola,
                          hemos generado una contraseña temporal para tu cuenta.
                        </p>

                        <!-- PASSWORD BOX -->
                        <div
                          style="
                            background:linear-gradient(135deg,#f9a825,#f57c00);
                            padding:22px;
                            border-radius:12px;
                            text-align:center;
                            margin:30px 0;
                          "
                        >
                          <span
                            style="
                              color:#000;
                              font-size:32px;
                              font-weight:bold;
                              letter-spacing:4px;
                            "
                          >
                            ${password}
                          </span>
                        </div>

                        <p
                          style="
                            color:#555;
                            font-size:15px;
                            line-height:24px;
                          "
                        >
                          Por seguridad, te recomendamos cambiar esta contraseña
                          después de iniciar sesión.
                        </p>

                        <!-- WARNING -->
                        <div
                          style="
                            margin-top:35px;
                            background:#fff4e5;
                            border-left:5px solid #ff9800;
                            padding:18px;
                            border-radius:8px;
                          "
                        >
                          <p
                            style="
                              margin:0;
                              color:#8a5a00;
                              font-size:14px;
                              line-height:22px;
                            "
                          >
                            ⚠️ Este correo fue generado automáticamente.
                            Por favor NO respondas a este mensaje, ya que
                            este buzón no es monitoreado.
                          </p>
                        </div>

                      </td>
                    </tr>

                    <!-- FOOTER -->
                    <tr>
                      <td
                        align="center"
                        style="
                          background:#0b5fa5;
                          padding:20px;
                        "
                      >
                        <p
                          style="
                            color:#ffffff;
                            margin:0;
                            font-size:13px;
                          "
                        >
                          © ${new Date().getFullYear()} SAC Seguros y Asesoría al Comercio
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

      return response;
    } catch (error) {
      console.error(error);

      throw new InternalServerErrorException(
        'Error enviando correo',
      );
    }
  }
}