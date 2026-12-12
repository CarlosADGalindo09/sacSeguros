import { Controller, Get, UseGuards, Query } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { SoloPersonalGuard } from 'src/auth/solo-personal.guard';
import { RangoFechasDto } from './dto/rango-fechas.dto';

//DATOS GLOBALES DE SAC: LOS USUARIOS DEL CLIENTE (PERFIL 3) NO TIENEN ACCESO
@UseGuards(JwtAuthGuard, SoloPersonalGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('datos-mensuales-pagos-reales') //GRAFICA DE DATOS MENSUALES DE PAGOS REALES
  datosMensualesPagosReales() {
    return this.dashboardService.datosMensualesPagosReales();
  }

  @Get('datos-mensuales-facturado') //GRAFICA DE DATOS MENSUALES FACTURADO
  datosMensualesFacturado() {
    return this.dashboardService.datosMensualesFacturado();
  }

  @Get('cliente-mayor') //CLIENTE MAS CONSUMEN
  clienteMayor(@Query() { fechaIni, fechaFin }: RangoFechasDto) {
    return this.dashboardService.clienteMayor(
      fechaIni + ' 00:00:00',
      fechaFin + ' 23:59:59',
    );
  }

  @Get('cliente-no-asegura') //CLIENTES QUE NO HAN ASEGURADO EN LOS ULTIMOS N DIAS
  clienteNoAsegura() {
    return this.dashboardService.clienteNoAsegura();
  }

  @Get('clientes-sin-asegurar') //AVISO AL INICIAR SESION: CLIENTES QUE YA ASEGURARON Y LLEVAN N DIAS SIN ASEGURAR
  clientesSinAsegurar() {
    return this.dashboardService.clientesSinAsegurar();
  }

  @Get('clientes-bloqueados') //LISTA DE CLIENTES BLOQUEADOS CON SU ADEUDO
  clientesBloqueados() {
    return this.dashboardService.clientesBloqueados();
  }

  @Get('mercancia-mayor') //MERCANCIA MAS CONSUMEN
  mercanciaMayor(@Query() { fechaIni, fechaFin }: RangoFechasDto) {
    return this.dashboardService.mercanciaMayor(
      fechaIni + ' 00:00:00',
      fechaFin + ' 23:59:59',
    );
  }

  @Get('mercancia-menor') //MERCANCIA MENOS CONSUMEN
  mercanciaMenor(@Query() { fechaIni, fechaFin }: RangoFechasDto) {
    return this.dashboardService.mercanciaMenor(
      fechaIni + ' 00:00:00',
      fechaFin + ' 23:59:59',
    );
  }

  @Get('facturas-vencidas') //LISTA DE FACTURAS VENCIDAS
  facturasVencidas() {
    return this.dashboardService.facturasVencidas();
  }

  @Get('solicitudes-pendientes') //LISTA DE solicitudes de seguro pendientes de facturar
  solicitudesPendientes() {
    return this.dashboardService.solicitudesPendientes();
  }

  @Get('categorias') //MONTOS POR CATEGORIA (SECO, REFRIGERADO, ISOTANQUE, CARGA, DEDUCIBLE)
  getCategorias(@Query() { fechaIni, fechaFin }: RangoFechasDto) {
    return this.dashboardService.getCategorias(
      fechaIni + ' 00:00:00',
      fechaFin + ' 23:59:59',
    );
  }
}
