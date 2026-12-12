import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { PermisoGuard, RequierePermiso } from 'src/perfiles/permiso.guard';
import { ReportesService } from './reportes.service';
import { ComisionesService } from './comisiones.service';
import {
  EnviarEstadoCuentaDto,
  ProcesarComisionesDto,
  ReporteAnualDto,
  ReporteClientesDto,
  ReporteComisionesDto,
} from './dto/reportes.dto';

const PERMISO_CUENTAS_COBRAR = '/reportes/rep-cuentas-cobrar';
const PERMISO_CLIENTES_FACTURAS = '/reportes/rep-clientes-facturas';
const PERMISO_FACTURACION_ANUAL = '/reportes/rep-facturacion-anual';
const PERMISO_COMISIONES_PAGAR = '/reportes/rep-comisiones-pagar';
const PERMISO_COMISIONES_PAGADAS = '/reportes/rep-comisiones-pagadas';

//CADA REPORTE SOLO LO PUEDEN CONSULTAR LOS PERFILES QUE TENGAN EL MODULO EN EL MODULO DE ROLES
@UseGuards(JwtAuthGuard, PermisoGuard)
@Controller('reportes')
export class ReportesController {
  constructor(
    private readonly reportesService: ReportesService,
    private readonly comisionesService: ComisionesService,
  ) {}

  @RequierePermiso(PERMISO_CUENTAS_COBRAR)
  @Get('cuentas-cobrar') //CLIENTES CON FACTURAS PENDIENTES DE PAGO
  cuentasPorCobrar() {
    return this.reportesService.cuentasPorCobrar();
  }

  @RequierePermiso(PERMISO_CUENTAS_COBRAR)
  @Get('cuentas-cobrar/:idCliente/facturas') //FACTURAS PENDIENTES DE PAGO DEL CLIENTE
  facturasPendientesCliente(
    @Param(
      'idCliente',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    idCliente: number,
  ) {
    return this.reportesService.facturasPendientesCliente(idCliente);
  }

  @RequierePermiso(PERMISO_CUENTAS_COBRAR)
  @HttpCode(HttpStatus.OK)
  @Post('cuentas-cobrar/:idCliente/enviar') //MANDA EL ESTADO DE CUENTA POR CORREO
  enviarEstadoCuenta(
    @Param(
      'idCliente',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    idCliente: number,
    @Body() { correosAdicionales }: EnviarEstadoCuentaDto,
  ) {
    return this.reportesService.enviarEstadoCuenta(
      idCliente,
      correosAdicionales,
    );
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

  @RequierePermiso(PERMISO_COMISIONES_PAGAR)
  @Get('comisiones-pagar/beneficiarios') //DISTRIBUIDORES Y COMISIONISTAS PARA EL FILTRO
  beneficiariosComisiones() {
    return this.comisionesService.beneficiarios();
  }

  @RequierePermiso(PERMISO_COMISIONES_PAGAR)
  @HttpCode(HttpStatus.OK)
  @Post('comisiones-pagar') //CALCULA LAS COMISIONES DE LOS DISTRIBUIDORES Y COMISIONISTAS SELECCIONADOS
  comisionesPagar(@Body() filtros: ReporteComisionesDto) {
    return this.comisionesService.comisionesPagar(filtros);
  }

  @RequierePermiso(PERMISO_COMISIONES_PAGAR)
  @HttpCode(HttpStatus.OK)
  @Post('comisiones-pagar/procesar') //MARCA COMO PAGADAS LAS COMISIONES DEL REPORTE
  procesarComisiones(@Body() proceso: ProcesarComisionesDto, @Req() req) {
    return this.comisionesService.procesarComisiones(
      proceso,
      Number(req.user.userId),
    );
  }

  @RequierePermiso(PERMISO_COMISIONES_PAGADAS)
  @Get('comisiones-pagadas/beneficiarios') //DISTRIBUIDORES Y COMISIONISTAS QUE YA TIENEN PAGOS, PARA EL FILTRO
  beneficiariosComisionesPagadas() {
    return this.comisionesService.beneficiariosPagados();
  }

  @RequierePermiso(PERMISO_COMISIONES_PAGADAS)
  @HttpCode(HttpStatus.OK)
  @Post('comisiones-pagadas') //COMISIONES PAGADAS POR FECHA DE PAGO
  comisionesPagadas(@Body() filtros: ReporteComisionesDto) {
    return this.comisionesService.comisionesPagadas(filtros);
  }
}
