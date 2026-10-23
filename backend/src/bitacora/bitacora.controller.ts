import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { BitacoraService } from './bitacora.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { PermisoGuard, RequierePermiso } from 'src/perfiles/permiso.guard';
import { RangoBitacoraDto } from './dto/create-bitacora.dto';

//LA BITACORA INCLUYE IPS Y DATOS CAPTURADOS: SOLO LA VEN LOS PERFILES CON EL MODULO ASIGNADO
@UseGuards(JwtAuthGuard, PermisoGuard)
@RequierePermiso('/configuracion/bitacora')
@Controller('bitacora')
export class BitacoraController {
  constructor(private readonly bitacoraService: BitacoraService) {}

  @Get()
  findAll(@Query() { fechaDesde, fechaHasta }: RangoBitacoraDto) {
    return this.bitacoraService.findAll(fechaDesde, fechaHasta);
  }

}
