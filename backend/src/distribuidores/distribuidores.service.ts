import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateDistribuidoresDto } from './dto/create-distribuidores.dto';
import { UpdateDistribuidoresDto } from './dto/update-distribuidores.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Distribuidores } from './entities/distribuidores.entity';
import { BitacoraService } from 'src/bitacora/bitacora.service';

@Injectable()
export class DistribuidoresService {
  constructor(
    @InjectRepository(Distribuidores)
    private distribuidorRepository: Repository<Distribuidores>,
    readonly bitacoraService: BitacoraService,
  ) {}

  async create(distribuidor: CreateDistribuidoresDto, idUsuarioReq: number) {
    const newDistribuidor = this.distribuidorRepository.create(distribuidor);
    const distribuidorSave =
      await this.distribuidorRepository.save(newDistribuidor);

    if (!distribuidorSave) {
      throw new HttpException(
        'Error al registrar el distribuidor',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'DISTRIBUIDORES',
      idAccionB: 1,
      idRegistroB: distribuidorSave.idDistribuidor,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }

  findAll() {
    return this.distribuidorRepository.query(
      'SELECT * FROM distribuidores WHERE idEstatusD=1',
    );
  }

  /* async findOne(id: number) {
    const distribuidorFound=await this.distribuidorRepository.findOne({
      where:{
        idDistribuidor:id,
        idEstatusD:1
      }
    });

    if(!distribuidorFound){
      throw new HttpException('El distribuidor no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    return distribuidorFound;
  } */

  async update(
    id: number,
    distribuidor: UpdateDistribuidoresDto,
    idUsuarioReq: number,
  ) {
    const distribuidorFound = await this.distribuidorRepository.findOne({
      where: {
        idDistribuidor: id,
        idEstatusD: 1,
      },
    });

    if (!distribuidorFound) {
      throw new HttpException(
        'El distribuidor no existe',
        HttpStatus.NOT_FOUND,
      ); //codigo 404
    }

    const distribuidorUpdate = Object.assign(distribuidorFound, distribuidor);
    const distribuidorSave =
      await this.distribuidorRepository.save(distribuidorUpdate);

    if (!distribuidorSave) {
      throw new HttpException(
        'Error al actualizar al distribuidor',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'DISTRIBUIDORES',
      idAccionB: 2,
      idRegistroB: id,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }

  async remove(id: number, idUsuarioReq: number) {
    const distribuidorFound = await this.distribuidorRepository.findOne({
      where: {
        idDistribuidor: id,
        idEstatusD: 1,
      },
    });

    if (!distribuidorFound) {
      throw new HttpException(
        'El distribuidor no existe',
        HttpStatus.NOT_FOUND,
      ); //codigo 404
    }

    const distribuidorSave = await this.distribuidorRepository.query(
      `UPDATE distribuidores SET idEstatusD=0 WHERE idDistribuidor=?`,
      [id],
    );

    if (!distribuidorSave) {
      throw new HttpException(
        'Error al eliminar el distribuidor',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'DISTRIBUIDORES',
      idAccionB: 5,
      idRegistroB: id,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }
}
