import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateAseguradosDto } from './dto/create-asegurados.dto';
import { UpdateAseguradosDto } from './dto/update-asegurados.dto';
import { Asegurados } from './entities/asegurados.entity';
import { Repository } from 'typeorm';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { BitacoraService } from 'src/bitacora/bitacora.service';

@Injectable()
export class AseguradosService {
  constructor(
    @InjectRepository(Asegurados)
    private aseguradoRepository: Repository<Asegurados>,
    @InjectRepository(Bitacora)
    private bitacoraRepository: Repository<Bitacora>,
    private readonly bitacoraService: BitacoraService,
  ) {}

  async create(asegurado: CreateAseguradosDto, idUsuarioReq: number) {
    if (asegurado.isDefaultA === true) {
      await this.aseguradoRepository.update(
        { isDefaultA: true }, // Criterio: donde el ID esté en la lista userIds
        { isDefaultA: false }, // Valores a actualizar
      );
    }

    const newAsegurado = this.aseguradoRepository.create(asegurado);
    const aseguradoSave = await this.aseguradoRepository.save(newAsegurado);

    if (!aseguradoSave) {
      throw new HttpException(
        'Error al registrar el asegurado',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'ASEGURADOS',
      idAccionB: 1,
      idRegistroB: aseguradoSave.idAsegurado,
    };

    return this.bitacoraService.registerBitacora(bitacora);
  }

  findAll() {
    return this.aseguradoRepository.find();
  }

  async update(
    id: number,
    asegurado: UpdateAseguradosDto,
    idUsuarioReq: number,
  ) {
    const aseguradoFound = await this.aseguradoRepository.findOneBy({
      idAsegurado: id,
    });

    if (!aseguradoFound) {
      throw new HttpException('El asegurado no existe', HttpStatus.NOT_FOUND); //codigo 404
    }

    if (asegurado.isDefaultA === true) {
      await this.aseguradoRepository.update(
        { isDefaultA: true }, // Criterio: donde el ID esté en la lista userIds
        { isDefaultA: false }, // Valores a actualizar
      );
    }

    const aseguradoUpdate = Object.assign(aseguradoFound, asegurado);
    const aseguradoSave = await this.aseguradoRepository.save(aseguradoUpdate);

    if (!aseguradoSave) {
      throw new HttpException(
        'Error al actualizar el asegurado',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'ASEGURADOS',
      idAccionB: 2,
      idRegistroB: id,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }

  async remove(id: number, idUsuarioReq: number) {
    const aseguradoFound = await this.aseguradoRepository.findOneBy({
      idAsegurado: id,
    });

    if (!aseguradoFound) {
      throw new HttpException('El asegurado no existe', HttpStatus.NOT_FOUND); //codigo 404
    }

    if (aseguradoFound.isDefaultA === true) {
      throw new HttpException(
        'Para eliminar este asegurado, primero haga otro predeterminado',
        HttpStatus.CONFLICT,
      ); //codigo 403
    }

    const aseguradoSave = await this.aseguradoRepository.query(
      `DELETE FROM asegurados WHERE idAsegurado=?`,
      [id],
    );

    if (!aseguradoSave) {
      throw new HttpException(
        'Error al eliminar el asegurado',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'ASEGURADOS',
      idAccionB: 5,
      idRegistroB: id,
    };

    return this.bitacoraService.registerBitacora(bitacora);
  }
}
