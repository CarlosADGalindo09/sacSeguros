import { exigirEnvio, errorDeEnvio } from '../../utils/respuesta-resend';
import { Injectable } from '@nestjs/common';
import { Resend } from 'resend';

@Injectable()
export class SendMailService {
  private resend: Resend;

  constructor() {
    this.resend = new Resend(process.env.RESEND_API_KEY);
  }

  async sendCotizacionMail(email: string, pdfBuffer: Buffer, folio: string) {
    try {
      const response = await this.resend.emails.send({
        from: 'Cotización SAC seguros <no-reply@sacseguros.cloud>',
        to: email,
        subject: 'Cotización de cobertura de seguro',
        html: `
          <div style=" font-family: Arial, Helvetica, sans-serif; background-color: #f4f6f9; padding: 40px 20px; "> <div style=" max-width: 600px; margin: auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1); "> <!-- HEADER --> <div style=" background: linear-gradient(135deg, #0f172a, #1e3a8a); padding: 30px; text-align: center; "> <h1 style=" color: #ffffff; margin: 0; font-size: 28px; "> Cotización Generada </h1> <p style=" color: #cbd5e1; margin-top: 10px; font-size: 14px; "> Documento generado automáticamente </p> </div> <!-- BODY --> <div style="padding: 40px 30px; color: #334155;"> <p style=" font-size: 16px; line-height: 1.7; margin-top: 0; "> Estimado cliente, </p> <p style=" font-size: 15px; line-height: 1.7; "> Se adjunta la cotización solicitada en formato PDF para su revisión. </p> <div style=" background-color: #f8fafc; border-left: 4px solid #2563eb; padding: 16px; border-radius: 8px; margin: 25px 0; "> <p style=" margin: 0; font-size: 14px; color: #475569; "> Si tiene dudas o requiere modificaciones en la cotización, favor de comunicarse con nuestro equipo. </p> </div> <p style=" font-size: 15px; line-height: 1.7; "> Gracias por confiar en nosotros. </p> <br> <p style=" margin: 0; font-size: 15px; font-weight: bold; color: #0f172a; "> Departamento Comercial </p> </div> <!-- FOOTER --> <div style=" background-color: #f1f5f9; padding: 20px; text-align: center; border-top: 1px solid #e2e8f0; "> <p style=" margin: 0; font-size: 12px; color: #64748b; line-height: 1.6; "> Este correo fue generado automáticamente.<br> Favor de no responder a este mensaje. </p> </div> </div> </div>
        `,
        attachments: [
          {
            filename: `cotizacion_${folio}.pdf`,
            content: pdfBuffer,
            contentType: 'application/pdf',
          },
        ],
      });

      return exigirEnvio(response, `la cotización ${folio}`);
    } catch (error) {
      throw errorDeEnvio(error);
    }
  }
}
