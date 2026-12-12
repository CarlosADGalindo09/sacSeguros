import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateComisionistaClienteDto } from './dto/create-comisionista-cliente.dto';
import { UpdateComisionistaClienteDto } from './dto/update-comisionista-cliente.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ComisionistaCliente } from './entities/comisionista-cliente.entity';
import { BitacoraService } from 'src/bitacora/bitacora.service';

@Injectable()
export class ComisionistaClienteService {
  constructor(
    @InjectRepository(ComisionistaCliente)
    private comisionistaClienteRepository: Repository<ComisionistaCliente>,
    private readonly bitacoraService: BitacoraService,
  ) {}

  async create(
    comisionistaCliente: CreateComisionistaClienteDto,
    idUsuarioReq: number,
  ) {
    const comisionistaClienteFound =
      await this.comisionistaClienteRepository.findOne({
        where: {
          idComisionistaCC: comisionistaCliente.idComisionistaCC,
          idClienteCC: comisionistaCliente.idClienteCC,
        },
      });

    if (comisionistaClienteFound) {
      throw new HttpException('El comisionista ya existe', HttpStatus.CONFLICT); //codigo 403
    }

    const newComisionistaCliente =
      this.comisionistaClienteRepository.create(comisionistaCliente);
    const comisionistaClienteSave =
      await this.comisionistaClienteRepository.save(newComisionistaCliente);

    if (!comisionistaClienteSave) {
      throw new HttpException(
        'Error al registrar el comisionista',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'COMISIONISTAS CLIENTES',
      idAccionB: 1,
      idRegistroB: comisionistaClienteSave.idComisionistaCliente,
    };

    return this.bitacoraService.registerBitacora(bitacora);
  }

  findAll(idClienteCC: number) {
    return this.comisionistaClienteRepository.query(
      `SELECT idComisionistaCliente,idClienteCC,idComisionistaCC,nomComisionista FROM comisionista_cliente LEFT JOIN comisionistas ON comisionista_cliente.idComisionistaCC=comisionistas.idComisionista WHERE idClienteCC=?`,
      [idClienteCC],
    );
  }

  async remove(id: number, idUsuarioReq: number) {
    const comisionistaClienteFound =
      await this.comisionistaClienteRepository.findOneBy({
        idComisionistaCliente: id,
      });

    if (!comisionistaClienteFound) {
      throw new HttpException(
        'El comisionista no existe',
        HttpStatus.NOT_FOUND,
      ); //codigo 404
    }

    const comisionistaClienteSave =
      await this.comisionistaClienteRepository.query(
        `DELETE FROM comisionista_cliente WHERE idComisionistaCliente=?`,
        [id],
      );

    if (!comisionistaClienteSave) {
      throw new HttpException(
        'Error al eliminar el comisionista',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'COMISIONISTAS CLIENTES',
      idAccionB: 5,
      idRegistroB: id,
    };

    return this.bitacoraService.registerBitacora(bitacora);
  }
}
