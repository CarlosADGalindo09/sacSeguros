import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateFacturasPagoDto } from './dto/create-facturas-pago.dto';
import { UpdateFacturasPagoDto } from './dto/update-facturas-pago.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FacturasPagos } from './entities/facturas-pagos.entity';
import { BitacoraService } from 'src/bitacora/bitacora.service';

@Injectable()
export class FacturasPagosService {
  constructor(
    @InjectRepository(FacturasPagos)
    private facturasPagosRepository: Repository<FacturasPagos>,
    readonly bitacoraService: BitacoraService,
  ) {}

  async create(facturasPagos: CreateFacturasPagoDto, idUsuarioReq: number) {
    const newFacturasPagos = this.facturasPagosRepository.create(facturasPagos);
    const facturasPagosSave =
      await this.facturasPagosRepository.save(newFacturasPagos);

    if (!facturasPagosSave) {
      throw new HttpException(
        'Error al registrar el pago de la factura',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'PAGOS FACTURAS',
      idAccionB: 1,
      idRegistroB: facturasPagosSave.idFacturasPagos,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }

  findAllIdFacturas(idFactura: number) {
    return this.facturasPagosRepository.find({
      where: { idFacturaFP: idFactura },
    });
  }

  findAllIdComplementoPago(idComplementoPago: number) {
    return this.facturasPagosRepository.find({
      where: { idComplementoPagoFP: idComplementoPago },
    });
  }

  async delete(idFactura: number, idUsuarioReq: number) {
    await this.facturasPagosRepository.delete({
      idComplementoPagoFP: idFactura,
    });

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'PAGOS FACTURAS',
      idAccionB: 1,
      idRegistroB: idFactura,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }
}
