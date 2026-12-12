import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

const TIMEOUT_SAFELINK_MS = 8000;

/**
 * OBTIENE EL TIPO DE CAMBIO DEL DIA DESDE SAFELINK.
 * EL TIPO DE CAMBIO ES DIARIO, POR LO QUE SE GUARDA EN MEMORIA POR FECHA Y SOLO SE CONSULTA
 * UNA VEZ AL DIA (ANTES SE HACIAN 2 PETICIONES EXTERNAS EN CADA LOGIN Y EN CADA /auth/me).
 * SI SAFELINK FALLA NO SE BLOQUEA LA SESION: SE REGRESA EL ULTIMO VALOR CONOCIDO O null.
 */
@Injectable()
export class TipoCambioService {
  private readonly logger = new Logger(TipoCambioService.name);

  private cache: { fecha: string; valor: number } | null = null;

  //EVITA QUE VARIAS PETICIONES SIMULTANEAS CONSULTEN SAFELINK AL MISMO TIEMPO
  private peticionEnCurso: Promise<number | null> | null = null;

  async getTipoCambio(): Promise<number | null> {
    const hoy = this.getFechaHoy();

    if (this.cache?.fecha === hoy) {
      return this.cache.valor;
    }

    if (!this.peticionEnCurso) {
      this.peticionEnCurso = this.consultarSafeLink(hoy).finally(() => {
        this.peticionEnCurso = null;
      });
    }

    return this.peticionEnCurso;
  }

  private async consultarSafeLink(fecha: string): Promise<number | null> {
    const headers = {
      'Content-Type': 'application/json',
      'x-api-key': process.env.API_KEY_SAFELINK,
    };

    try {
      //INICIAMOS SESION EN SAFELINK
      const responseLogin = await axios.post(
        `${process.env.URL_LOGIN_API_SAFELINK}/login`,
        {
          email: process.env.EMAIL_SAFELINK,
          password: process.env.PASSWORD_SAFELINK,
        },
        { headers, timeout: TIMEOUT_SAFELINK_MS },
      );

      const responseTipoCambio = await axios.get(
        `${process.env.URL_API_SAFELINK}/getTipoCambio/date/${fecha}`,
        {
          headers: {
            ...headers,
            Authorization: `Bearer ${responseLogin.data.token}`,
          },
          timeout: TIMEOUT_SAFELINK_MS,
        },
      );

      const valor = Number(responseTipoCambio.data?.data?.tipo_cambio);

      if (!Number.isFinite(valor) || valor <= 0) {
        throw new Error(
          `SafeLink regreso un tipo de cambio invalido: ${responseTipoCambio.data?.data?.tipo_cambio}`,
        );
      }

      this.cache = { fecha, valor };
      return valor;
    } catch (error) {
      const mensaje = axios.isAxiosError(error)
        ? `${error.message} (${error.response?.status ?? 'sin respuesta'})`
        : String(error);
      this.logger.warn(
        `No fue posible obtener el tipo de cambio de SafeLink: ${mensaje}`,
      );

      //SE REGRESA EL ULTIMO TIPO DE CAMBIO CONOCIDO PARA NO DEJAR AL USUARIO SIN DATO
      return this.cache?.valor ?? null;
    }
  }

  getFechaHoy() {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Mexico_City',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  }
}
