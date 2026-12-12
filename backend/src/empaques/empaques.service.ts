import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateEmpaquesDto } from './dto/create-empaques.dto';
import { UpdateEmpaquesDto } from './dto/update-empaques.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Empaques } from './entities/empaques.entity';
import { Repository } from 'typeorm';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { BitacoraService } from 'src/bitacora/bitacora.service';

@Injectable()
export class EmpaquesService {
  constructor(
    @InjectRepository(Empaques) private empaqueRepository: Repository<Empaques>,
    readonly bitacoraService: BitacoraService,
  ) {}

  async create(empaque: CreateEmpaquesDto, idUsuarioReq) {
    const newEmpaque = this.empaqueRepository.create(empaque);
    const empaqueSave = await this.empaqueRepository.save(newEmpaque);

    if (!empaqueSave) {
      throw new HttpException(
        'Error al registrar el empaque',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'EMPAQUES',
      idAccionB: 1,
      idRegistroB: empaqueSave.idEmpaque,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }

  findAll() {
    return this.empaqueRepository.query(
      `SELECT * FROM empaques WHERE idEstatusE=1`,
    );
  }

  async update(id: number, empaque: UpdateEmpaquesDto, idUsuarioReq) {
    const empaqueFound = await this.empaqueRepository.findOne({
      where: {
        idEmpaque: id,
        idEstatusE: 1,
      },
    });

    if (!empaqueFound) {
      throw new HttpException('El empaque no existe', HttpStatus.NOT_FOUND); //codigo 404
    }

    const empaqueUpdate = Object.assign(empaqueFound, empaque);

    const empaqueSave = await this.empaqueRepository.save(empaqueUpdate);

    if (!empaqueSave) {
      throw new HttpException(
        'Error al actualizar el empaque',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'EMPAQUES',
      idAccionB: 2,
      idRegistroB: id,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }

  async remove(id: number, idUsuarioReq) {
    const empaqueFound = await this.empaqueRepository.findOne({
      where: {
        idEmpaque: id,
        idEstatusE: 1,
      },
    });

    if (!empaqueFound) {
      throw new HttpException('El empaque no existe', HttpStatus.NOT_FOUND); //codigo 404
    }

    const empaqueSave = await this.empaqueRepository.query(
      `UPDATE empaques SET idEstatusE=0 WHERE idEmpaque=?`,
      [id],
    );

    if (!empaqueSave) {
      throw new HttpException(
        'Error al eliminar el empaque',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'EMPAQUES',
      idAccionB: 5,
      idRegistroB: id,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }
}
