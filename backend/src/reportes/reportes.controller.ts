import { Body, Controller, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { PermisoGuard, RequierePermiso } from 'src/perfiles/permiso.guard';
import { ReportesService } from './reportes.service';
import { EnviarEstadoCuentaDto, ReporteAnualDto, ReporteClientesDto } from './dto/reportes.dto';

const PERMISO_CUENTAS_COBRAR = '/reportes/rep-cuentas-cobrar';
const PERMISO_CLIENTES_FACTURAS = '/reportes/rep-clientes-facturas';
const PERMISO_FACTURACION_ANUAL = '/reportes/rep-facturacion-anual';

//CADA REPORTE SOLO LO PUEDEN CONSULTAR LOS PERFILES QUE TENGAN EL MODULO EN EL MODULO DE ROLES
@UseGuards(JwtAuthGuard, PermisoGuard)
@Controller('reportes')
export class ReportesController {
  constructor(private readonly reportesService: ReportesService) {}

  @RequierePermiso(PERMISO_CUENTAS_COBRAR)
  @Get('cuentas-cobrar') //CLIENTES CON FACTURAS PENDIENTES DE PAGO
  cuentasPorCobrar() {
    return this.reportesService.cuentasPorCobrar();
  }

  @RequierePermiso(PERMISO_CUENTAS_COBRAR)
  @Get('cuentas-cobrar/:idCliente/facturas') //FACTURAS PENDIENTES DE PAGO DEL CLIENTE
  facturasPendientesCliente(@Param('idCliente', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idCliente: number) {
    return this.reportesService.facturasPendientesCliente(idCliente);
  }

  @RequierePermiso(PERMISO_CUENTAS_COBRAR)
  @HttpCode(HttpStatus.OK)
  @Post('cuentas-cobrar/:idCliente/enviar') //MANDA EL ESTADO DE CUENTA POR CORREO
  enviarEstadoCuenta(
    @Param('idCliente', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idCliente: number,
    @Body() { correosAdicionales }: EnviarEstadoCuentaDto,
  ) {
    return this.reportesService.enviarEstadoCuenta(idCliente, correosAdicionales);
  }

  @RequierePermiso(PERMISO_CLIENTES_FACTURAS)
  @Get('clientes-facturas') //FACTURAS Y MONTO FACTURADO POR CLIENTE
  clientesFacturas(@Query() filtros: ReporteClientesDto) {
    return this.reportesService.clientesFacturas(filtros);
  }

  @RequierePermiso(PERMISO_FACTURACION_ANUAL)
  @Get('facturacion-anual') //FACTURADO POR MES DEL AÑO
  facturacionAnual(@Query() { anio }: ReporteAnualDto) {
    return this.reportesService.facturacionAnual(anio);
  }
}
