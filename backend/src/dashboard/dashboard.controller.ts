import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe, HttpStatus, Query } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { CreateDashboardDto } from './dto/create-dashboard.dto';
import { UpdateDashboardDto } from './dto/update-dashboard.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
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
  clienteMayor(@Query('fechaIni') fechaIni: string,@Query('fechaFin') fechaFin: string) {
    return this.dashboardService.clienteMayor(fechaIni+' 00:00:00',fechaFin+' 23:59:59');
  }

  @Get('cliente-no-asegura') //CLIENTE MENOS CONSUMEN
  clienteNoAsegura(@Query('fechaIni') fechaIni: string,@Query('fechaFin') fechaFin: string) {
    return this.dashboardService.clienteNoAsegura();
  }

  @Get('mercancia-mayor') //MERCANCIA MAS CONSUMEN
  mercanciaMayor(@Query('fechaIni') fechaIni: string,@Query('fechaFin') fechaFin: string) {
    return this.dashboardService.mercanciaMayor(fechaIni+' 00:00:00',fechaFin+' 23:59:59');
  }

  @Get('mercancia-menor') //MERCANCIA MENOS CONSUMEN
  mercanciaMenor(@Query('fechaIni') fechaIni: string,@Query('fechaFin') fechaFin: string) {
    return this.dashboardService.mercanciaMenor(fechaIni+' 00:00:00',fechaFin+' 23:59:59');
  }

  @Get('facturas-vencidas') //LISTA DE FACTURAS VENCIDAS
  facturasVencidas() {
    return this.dashboardService.facturasVencidas();
  }

  @Get('solicitudes-pendientes') //LISTA DE solicitudes de seguro pendientes de facturar
  solicitudesPendientes() {
    return this.dashboardService.solicitudesPendientes();
  }

  @Get('categorias') //MERCANCIA MENOS CONSUMEN
  getCategorias(@Query('fechaIni') fechaIni: string,@Query('fechaFin') fechaFin: string) {
    return this.dashboardService.getCategorias(fechaIni+' 00:00:00',fechaFin+' 23:59:59');
  }
  
}
