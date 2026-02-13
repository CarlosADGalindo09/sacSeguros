import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MunicipiosSeguros } from './entities/municipios-seguros.entity';
import { Repository } from 'typeorm';

@Injectable()
export class MunicipiosSegurosService {

  constructor(@InjectRepository(MunicipiosSeguros) private municipiosSegurosRepository:Repository<MunicipiosSeguros>){}

  findAll(idEstado: number) {
    return this.municipiosSegurosRepository.find(
      {where:{idEstadoM:idEstado}}
    );
  }
}
