import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { Clientes } from 'src/clientes/entities/clientes.entity';
import { SendMailCuentasVencidad } from './send-mail-cuentas-vencidas.service';

@Injectable()
export class TareasProgramadasService {

    constructor(
        @InjectRepository(Clientes) private clientesRepository:Repository<Clientes>,readonly sendMailCuentasVencidasService: SendMailCuentasVencidad,
    ) {}

  private readonly logger = new Logger(TareasProgramadasService.name);

  private readonly timeZone = 'America/Mexico_City';

  /**
   * Cada viernes a las 11:00 AM
   */
  @Cron('0 11 * * 5', {
    timeZone: 'America/Mexico_City',
  })
  async ejecutarCadaViernes() {

    const ahora = new Date();

    if (this.esUltimoDiaDelMes(ahora)) {

      this.logger.log(
        'Hoy es viernes y último día del mes. Ejecutando únicamente el proceso mensual.',
      );

      await this.getCuentasClientes();

      return;
    }

    this.logger.log('Ejecutando proceso de viernes...');

    await this.getCuentasClientes();
  }

  /**
   * Último día de cada mes a las 11:00 AM
   */
  @Cron('0 11 L * *', {
    timeZone: 'America/Mexico_City',
  })
  async ejecutarUltimoDiaMes() {

    const ahora = new Date();

    if (this.esViernes(ahora)) {

      this.logger.log(
        'El último día del mes es viernes. No se ejecutará nuevamente el proceso mensual.',
      );

      return;
    }

    this.logger.log('Ejecutando proceso del último día del mes...');

    await this.getCuentasClientes();
  }

  /**
   * Obtiene las partes de la fecha en horario de Ciudad de México.
   */
  private obtenerFechaMexico(fecha: Date) {

    const partes = new Intl.DateTimeFormat('en-US', {
      timeZone: this.timeZone,
      weekday: 'short',
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    }).formatToParts(fecha);

    const obtener = (tipo: string) =>
      partes.find(p => p.type === tipo)?.value;

    return {
      weekday: obtener('weekday'),
      day: Number(obtener('day')),
      month: Number(obtener('month')),
      year: Number(obtener('year')),
    };
  }

  /**
   * Determina si es viernes en horario de México.
   */
  private esViernes(fecha: Date): boolean {

    const fechaMexico = this.obtenerFechaMexico(fecha);

    return fechaMexico.weekday === 'Fri';
  }

  /**
   * Determina si es el último día del mes en horario de México.
   */
  private esUltimoDiaDelMes(fecha: Date): boolean {

    const fechaMexico = this.obtenerFechaMexico(fecha);

    const ultimoDia = new Date(
      fechaMexico.year,
      fechaMexico.month,
      0,
    ).getDate();

    return fechaMexico.day === ultimoDia;
  }

  /**
   * Proceso mensual.
   */
  private async getCuentasClientes() {

    const clientesFound = await this.clientesRepository.find({where:{idEstatusC:Not(0)}});

    for (const cliente of clientesFound) {

      const cuentasClienteFound = await this.clientesRepository.query(`
        SELECT 
          idCliente,
          nomCliente,
          correoC,
          CONCAT(serieLocalF,' ',folioLocalF) AS factura,
          DATE_FORMAT(fechaFacturaF, '%d/%m/%Y') AS fechaFactura,
          DATE_FORMAT(DATE_ADD(fechaFacturaF, INTERVAL diasVencimientoC DAY), '%d/%m/%Y') AS fechaLimite,
          restaF,
          DATE_ADD(fechaFacturaF, INTERVAL diasVencimientoC DAY) AS fechaLimitePago 
        FROM clientes 
        INNER JOIN facturas ON clientes.idCliente=facturas.idClienteF 
        WHERE idCliente=${cliente.idCliente} AND idEstatusF=2 AND DATE_ADD(fechaFacturaF, INTERVAL diasVencimientoC DAY)>CURDATE() 
        ORDER BY fechaFacturaF DESC
      `);

      if(cuentasClienteFound.length>0){
        await this.sendMailCuentasVencidasService.sendMailCuentasVencidas(cuentasClienteFound)
      }

    }

    // Aquí colocas tu proceso
    // await this.miProcesoMensual();
  }
}