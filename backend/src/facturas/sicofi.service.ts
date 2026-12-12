import { ErrorParaUsuario } from '../utils/error-para-usuario';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { httpProveedor } from 'src/utils/http-proveedores';
import { Proceso } from 'src/proceso/entities/proceso.entity';
import { ThrowErrorService } from 'src/utils/throw-error.service';

/**
 * TODA LA COMUNICACION CON SICOFI (ANTES ESTABA REPETIDA DENTRO DE FacturasService).
 * EL TOKEN SE OBTIENE UNA VEZ AL DIA Y SE GUARDA EN LA TABLA proceso (idProceso = 1).
 */
@Injectable()
export class SicofiService {
  constructor(
    @InjectRepository(Proceso) private procesoRepository: Repository<Proceso>,
    private readonly throwErrorService: ThrowErrorService,
  ) {}

  private credenciales() {
    return {
      usuario: process.env.CORREO_SICOFI!,
      contrasena: process.env.PASSWORD_SICOFI!,
    };
  }

  //TIMBRA UNA FACTURA (CFDI 4.0 TIPO INGRESO). REGRESA EL XML TIMBRADO
  async timbrarFactura(datos: Record<string, unknown>): Promise<string> {
    const token = await this.login();

    try {
      const response = await httpProveedor.post(
        `${process.env.URL_SICOFI}/comprobante40/factura40`,
        { ...this.credenciales(), ...datos },
        { headers: { Authorization: `Bearer ${token}` }, responseType: 'text' },
      );
      return response.data;
    } catch (error) {
      this.throwErrorService.throwErrorService(
        'Facturar en SICOFI',
        error,
        HttpStatus.UNAUTHORIZED,
      );
    }
  }

  //TIMBRA UN COMPLEMENTO DE PAGO (CFDI 4.0 TIPO P). REGRESA LA RESPUESTA COMPLETA (TEXTO JSON CON EL XML)
  async timbrarPago(datos: Record<string, unknown>): Promise<string> {
    const token = await this.login();

    try {
      const response = await httpProveedor.post(
        `${process.env.URL_SICOFI}/comprobante40/pagos40`,
        { ...this.credenciales(), ...datos },
        { headers: { Authorization: `Bearer ${token}` }, responseType: 'text' },
      );
      return response.data;
    } catch (error) {
      this.throwErrorService.throwErrorService(
        'Generar complemento de pago',
        error,
        HttpStatus.UNAUTHORIZED,
      );
    }
  }

  async cancelar(uuid: string, motivoCancelacion: string) {
    const token = await this.login();

    try {
      const response = await httpProveedor.post(
        `${process.env.URL_SICOFI}/cancela`,
        {
          ...this.credenciales(),
          UUID: uuid,
          Version: '4.0',
          MotivoCancelacion: motivoCancelacion,
        },
        { headers: { Authorization: `Bearer ${token}` }, responseType: 'text' },
      );
      return response.data;
    } catch (error) {
      this.throwErrorService.throwErrorService(
        'Cancelar factura',
        error,
        HttpStatus.UNAUTHORIZED,
      );
    }
  }

  async obtenerPdf(uuid: string): Promise<Buffer> {
    const token = await this.login();

    try {
      const response = await httpProveedor.post(
        `${process.env.URL_SICOFI}/Comprobante33/PDF`,
        { ...this.credenciales(), UUID: uuid, Version: '4.0' },
        { headers: { Authorization: `Bearer ${token}` }, responseType: 'json' },
      );

      if (!response.data?.pdfB64) {
        throw new ErrorParaUsuario('SICOFI no regresó el PDF de la factura');
      }

      return Buffer.from(response.data.pdfB64, 'base64');
    } catch (error) {
      this.throwErrorService.throwErrorService(
        'Obtener PDF de la factura en SICOFI',
        error,
        HttpStatus.BAD_GATEWAY,
      );
    }
  }

  //OBTENEMOS EL TOKEN MEDIANTE EL LOGIN O DE LA TABLA PROCESO
  async login(): Promise<string> {
    const tokenFound = await this.procesoRepository.findOneBy({ idProceso: 1 });

    if (!tokenFound) {
      throw new HttpException(
        'No se pudo obtener el token',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const fechaHoy = this.getFechaHoy();

    if (fechaHoy === tokenFound.fechaProceso) {
      return tokenFound.tokenSicofi;
    }

    let tokenSicofi = '';
    try {
      const responseLogin = await httpProveedor.post(
        `${process.env.URL_SICOFI}/auth/token`,
        {},
        {
          auth: {
            username: process.env.CORREO_SICOFI!,
            password: process.env.PASSWORD_SICOFI!,
          },
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
        },
      );
      tokenSicofi = responseLogin.data.token;
    } catch (error) {
      this.throwErrorService.throwErrorService(
        'Obtener token de SICOFI',
        error,
        HttpStatus.UNAUTHORIZED,
      );
    }

    await this.procesoRepository.update(
      { idProceso: 1 },
      { fechaProceso: fechaHoy, tokenSicofi },
    );

    return tokenSicofi;
  }

  //FECHA EN FORMATO AAAA-MM-DD (HORA DE MEXICO)
  getFechaHoy() {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Mexico_City',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  }

  //FECHA Y HORA PARA EL CFDI (AAAA-MM-DDTHH:MM:SS, HORA DE MEXICO)
  getDateTime() {
    return new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'America/Mexico_City',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    })
      .format(new Date())
      .replace(' ', 'T');
  }
}
