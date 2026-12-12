import { Controller, Get, HttpCode, HttpStatus, Res } from '@nestjs/common';
import { Response } from 'express';
import { DataSource } from 'typeorm';

const TIEMPO_LIMITE_BD_MS = 3000;

/**
 * INF-04: PUNTO DE SALUD PARA EL MONITOREO EXTERNO (UPTIME ROBOT, UPTIME KUMA, PM2, NGINX, ETC.).
 * NO PIDE SESION Y NO MUESTRA DATOS INTERNOS: SOLO SI EL BACKEND RESPONDE Y SI LA BASE DE DATOS CONTESTA.
 * 200 = TODO BIEN; 503 = LA BASE NO RESPONDE EN 3 SEGUNDOS. NO CONSULTA SAFELINK NI SICOFI PARA NO GASTAR SUS LLAMADAS.
 */
@Controller('health')
export class SaludController {
  constructor(private readonly dataSource: DataSource) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async revisar(@Res({ passthrough: true }) res: Response) {
    res.setHeader('Cache-Control', 'no-store');

    const baseDatos = await this.revisarBaseDatos();
    if (!baseDatos) {
      res.status(HttpStatus.SERVICE_UNAVAILABLE);
    }

    return {
      estado: baseDatos ? 'ok' : 'error',
      baseDatos: baseDatos ? 'ok' : 'sin respuesta',
      segundosActivo: Math.round(process.uptime()),
    };
  }

  private async revisarBaseDatos(): Promise<boolean> {
    let temporizador: NodeJS.Timeout | undefined;
    try {
      await Promise.race([
        this.dataSource.query('SELECT 1'),
        new Promise((_, rechazar) => {
          temporizador = setTimeout(
            () => rechazar(new Error('tiempo agotado')),
            TIEMPO_LIMITE_BD_MS,
          );
        }),
      ]);
      return true;
    } catch {
      return false;
    } finally {
      clearTimeout(temporizador);
    }
  }
}
