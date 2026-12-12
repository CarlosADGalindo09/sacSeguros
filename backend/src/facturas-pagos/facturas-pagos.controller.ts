import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
  HttpStatus,
} from '@nestjs/common';
import { FacturasPagosService } from './facturas-pagos.service';
import { CreateFacturasPagoDto } from './dto/create-facturas-pago.dto';
import { UpdateFacturasPagoDto } from './dto/update-facturas-pago.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('facturas-pagos')
export class FacturasPagosController {
  constructor(private readonly facturasPagosService: FacturasPagosService) {}

  /* @Get('facturas/:id')  //OBTENEMOS TODOS LOS PAGOS HECHOS A LA FACTURA
  findAllIdFacturas(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idFactura: number) {
    return this.facturasPagosService.findAllIdFacturas(idFactura);
  }

  @Get('complemento-pago/:id')  //OBTENEMOS TODOS LOS PAGOS QUE SE HICIERON CON EL COMPLEMENTO DE PAGO
  findAllIdComplementoPago(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idComplementoPago: number) {
    return this.facturasPagosService.findAllIdComplementoPago(idComplementoPago);
  } */
}
