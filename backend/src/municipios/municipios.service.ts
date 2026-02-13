import { Injectable } from '@nestjs/common';
import { CreateMunicipiosDto } from './dto/create-municipios.dto';
import { UpdateMunicipiosDto } from './dto/update-municipios.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Municipios } from './entities/municipios.entity';

@Injectable()
export class MunicipiosService {

  constructor(@InjectRepository(Municipios) private municipiosRepository:Repository<Municipios>){}

  findAll() {
    return this.municipiosRepository.find();
  }

  /* findOne(id: number) {
    return this.municipiosRepository.find(
      {where:{idEstadoM:idEstado}}
    );
  } */
}
