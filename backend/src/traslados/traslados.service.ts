import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateTrasladosDto } from './dto/create-traslados.dto';
import { UpdateTrasladosDto } from './dto/update-traslados.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Traslados } from './entities/traslados.entity';
import { Repository } from 'typeorm';
import { BitacoraService } from 'src/bitacora/bitacora.service';

@Injectable()
export class TrasladosService {
  constructor(
    @InjectRepository(Traslados)
    private trasladoRepository: Repository<Traslados>,
    readonly bitacoraService: BitacoraService,
  ) {}

  async create(traslado: CreateTrasladosDto, idUsuarioReq) {
    const newTraslado = this.trasladoRepository.create(traslado);
    const trasladoSave = await this.trasladoRepository.save(newTraslado);

    if (!trasladoSave) {
      throw new HttpException(
        'Error al registrar el traslado',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'TRASLADOS',
      idAccionB: 1,
      idRegistroB: trasladoSave.idTraslado,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }

  findAll() {
    return this.trasladoRepository.query(
      `SELECT * FROM traslados WHERE idEstatusT=1`,
    );
  }

  async update(id: number, traslado: UpdateTrasladosDto, idUsuarioReq) {
    const trasladoFound = await this.trasladoRepository.findOne({
      where: {
        idTraslado: id,
        idEstatusT: 1,
      },
    });

    if (!trasladoFound) {
      throw new HttpException(
        'La forma de traslado no existe',
        HttpStatus.NOT_FOUND,
      ); //codigo 404
    }

    const trasladoUpdate = Object.assign(trasladoFound, traslado);
    const trasladoSave = await this.trasladoRepository.save(trasladoUpdate);

    if (!trasladoSave) {
      throw new HttpException(
        'Error al actualizar el traslado',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'TRASLADOS',
      idAccionB: 2,
      idRegistroB: id,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }

  async remove(id: number, idUsuarioReq) {
    const trasladoFound = await this.trasladoRepository.findOne({
      where: {
        idTraslado: id,
        idEstatusT: 1,
      },
    });

    if (!trasladoFound) {
      throw new HttpException(
        'La forma de traslado no existe',
        HttpStatus.NOT_FOUND,
      ); //codigo 404
    }

    const trasladoSave = await this.trasladoRepository.query(
      `UPDATE traslados SET idEstatusT=0 WHERE idTraslado=?`,
      [id],
    );

    if (!trasladoSave) {
      throw new HttpException(
        'Error al eliminar el traslado',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'TRASLADOS',
      idAccionB: 5,
      idRegistroB: id,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }
}
