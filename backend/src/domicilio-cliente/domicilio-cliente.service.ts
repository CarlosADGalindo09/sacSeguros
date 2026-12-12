import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateDomicilioClienteDto } from './dto/create-domicilio-cliente.dto';
import { UpdateDomicilioClienteDto } from './dto/update-domicilio-cliente.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { DomicilioCliente } from './entities/domicilio-cliente.entity';
import { BitacoraService } from 'src/bitacora/bitacora.service';

@Injectable()
export class DomicilioClienteService {
  constructor(
    @InjectRepository(DomicilioCliente)
    private domicilioClienteRepository: Repository<DomicilioCliente>,
    readonly bitacoraService: BitacoraService,
  ) {}

  async create(
    domicilioCliente: CreateDomicilioClienteDto,
    idUsuarioReq: number,
  ) {
    if (domicilioCliente.isDefaultDC === true) {
      await this.domicilioClienteRepository.update(
        { idClienteDC: domicilioCliente.idClienteDC }, // Criterio: donde el ID esté en la lista userIds
        { isDefaultDC: false }, // Valores a actualizar
      );
    }

    const newDomicilioCliente =
      this.domicilioClienteRepository.create(domicilioCliente);
    const domicilioClienteSave =
      await this.domicilioClienteRepository.save(newDomicilioCliente);

    if (!domicilioClienteSave) {
      throw new HttpException(
        'Error al registrar el domicilio del cliente',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'DOMICILIOS CLIENTES',
      idAccionB: 1,
      idRegistroB: domicilioClienteSave.idDomicilioCliente,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }

  findAll(id: number) {
    return this.domicilioClienteRepository.query(
      `SELECT *,nomPais,nomEstado FROM domicilio_cliente INNER JOIN paises ON domicilio_cliente.idPaisDC=paises.idPais INNER JOIN estados ON domicilio_cliente.idEstadoDC=estados.idEstado WHERE idClienteDC=? ORDER BY isDefaultDC DESC`,
      [id],
    );
  }

  async update(
    id: number,
    domicilioCliente: UpdateDomicilioClienteDto,
    idUsuarioReq: number,
  ) {
    const domicilioClienteFound =
      await this.domicilioClienteRepository.findOneBy({
        idDomicilioCliente: id,
      });

    if (!domicilioClienteFound) {
      throw new HttpException(
        'El domicilio cliente no existe',
        HttpStatus.NOT_FOUND,
      ); //codigo 404
    }

    const domicilioClienteUpdate = Object.assign(
      domicilioClienteFound,
      domicilioCliente,
    );

    //EL PREDETERMINADO ES UNO POR CLIENTE: SOLO SE DESMARCAN LOS DOMICILIOS DE ESTE CLIENTE (ANTES SE DESMARCABAN LOS DE TODOS)
    const domicilioClienteSave =
      await this.domicilioClienteRepository.manager.transaction(
        async (manager) => {
          if (domicilioCliente.isDefaultDC === true) {
            await manager.update(
              DomicilioCliente,
              {
                idClienteDC: domicilioClienteUpdate.idClienteDC,
                isDefaultDC: true,
                idDomicilioCliente: Not(id),
              },
              { isDefaultDC: false },
            );
          }
          return manager.save(domicilioClienteUpdate);
        },
      );

    if (!domicilioClienteSave) {
      throw new HttpException(
        'Error al actualizar el domicilio del cliente',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'DOMICILIOS CLIENTES',
      idAccionB: 2,
      idRegistroB: id,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }

  async remove(id: number, idUsuarioReq: number) {
    const domicilioClienteFound =
      await this.domicilioClienteRepository.findOneBy({
        idDomicilioCliente: id,
      });

    if (!domicilioClienteFound) {
      throw new HttpException(
        'El domicilio cliente no existe',
        HttpStatus.NOT_FOUND,
      ); //codigo 404
    }

    if (domicilioClienteFound.isDefaultDC === true) {
      throw new HttpException(
        'Para eliminar este domicilio, primero haga otro predeterminado',
        HttpStatus.CONFLICT,
      ); //codigo 403
    }

    const domicilioClienteSave = await this.domicilioClienteRepository.query(
      `DELETE FROM domicilio_cliente WHERE idDomicilioCliente=?`,
      [id],
    );

    if (!domicilioClienteSave) {
      throw new HttpException(
        'Error al eliminar el domicilio del cliente',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'DOMICILIOS CLIENTES',
      idAccionB: 5,
      idRegistroB: id,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }
}
