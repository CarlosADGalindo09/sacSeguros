import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { CodigoPostalService } from './codigo-postal.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { BuscarCodigoPostalDto } from './dto/buscar-codigo-postal.dto';

@UseGuards(JwtAuthGuard)
@Controller('codigo-postal')
export class CodigoPostalController {
  constructor(private readonly codigoPostalService: CodigoPostalService) {}

  //CATALOGO COMPLETO (156,836 FILAS, UNOS 20 MB). SE CONSERVA PARA CLIENTES QUE AUN LO LLAMEN; LA WEB YA USA /buscar
  @Get()
  findAll() {
    return this.codigoPostalService.findAll();
  }

  //REN-01: SOLO LAS COLONIAS DE LOS CODIGOS QUE EMPIEZAN CON q (MAXIMO 100 FILAS, MENOS DE 20 KB)
  @Get('buscar')
  buscar(@Query() { q }: BuscarCodigoPostalDto) {
    return this.codigoPostalService.buscar(q);
  }
}
