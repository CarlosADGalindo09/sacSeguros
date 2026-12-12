import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateClienteBaseDto } from './dto/create-cliente-base.dto';
import { UpdateClienteBaseDto } from './dto/update-cliente-base.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { ClienteBase } from './entities/cliente-base.entity';
import { Repository } from 'typeorm';
import { BitacoraService } from 'src/bitacora/bitacora.service';

@Injectable()
export class ClienteBaseService {
  constructor(
    @InjectRepository(ClienteBase)
    private clienteBaseRepository: Repository<ClienteBase>,
    private readonly bitacoraService: BitacoraService,
  ) {}

  async create(clienteBase: CreateClienteBaseDto, idUsuarioReq: number) {
    const newClienteBase = this.clienteBaseRepository.create(clienteBase);
    const clienteBaseSave =
      await this.clienteBaseRepository.save(newClienteBase);

    if (!clienteBaseSave) {
      throw new HttpException(
        'Error al registrar el cliente base',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'CLIENTES BASE',
      idAccionB: 1,
      idRegistroB: clienteBaseSave.idClienteBase,
    };

    await this.bitacoraService.registerBitacora(bitacora);

    return clienteBaseSave;
  }

  findAll() {
    return this.clienteBaseRepository.query(
      'SELECT * FROM cliente_base WHERE idEstatusCB=1',
    );
  }

  /* async findOne(id: number) {
    const clienteBaseFound=await this.clienteBaseRepository.findOne({
      where:{
        idClienteBase:id,
        idEstatusCB:1
      }
    });

    if(!clienteBaseFound){
      throw new HttpException('El cliente base no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    return clienteBaseFound;
  } */

  async update(
    id: number,
    clienteBase: UpdateClienteBaseDto,
    idUsuarioReq: number,
  ) {
    const clienteBaseFound = await this.clienteBaseRepository.findOne({
      where: {
        idClienteBase: id,
        idEstatusCB: 1,
      },
    });

    if (!clienteBaseFound) {
      throw new HttpException(
        'El cliente base no existe',
        HttpStatus.NOT_FOUND,
      ); //codigo 404
    }

    const clienteBaseUpdate = Object.assign(clienteBaseFound, clienteBase);
    const clienteBaseSave =
      await this.clienteBaseRepository.save(clienteBaseUpdate);

    if (!clienteBaseSave) {
      throw new HttpException(
        'Error al actualizar el cliente base',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'CLIENTES BASE',
      idAccionB: 2,
      idRegistroB: id,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }

  async remove(id: number, idUsuarioReq: number) {
    const clienteBaseFound = await this.clienteBaseRepository.findOne({
      where: {
        idClienteBase: id,
        idEstatusCB: 1,
      },
    });

    if (!clienteBaseFound) {
      throw new HttpException(
        'El cliente base no existe',
        HttpStatus.NOT_FOUND,
      ); //codigo 404
    }

    const clienteBaseSave = await this.clienteBaseRepository.query(
      `UPDATE cliente_base SET idEstatusCB=0 WHERE idClienteBase=?`,
      [id],
    );

    if (!clienteBaseSave) {
      throw new HttpException(
        'Error al eliminar el cliente base',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'CLIENTES BASE',
      idAccionB: 5,
      idRegistroB: id,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }
}
