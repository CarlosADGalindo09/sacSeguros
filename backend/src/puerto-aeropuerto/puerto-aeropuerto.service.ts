import { Injectable } from '@nestjs/common';
import { CreatePuertoAeropuertoDto } from './dto/create-puerto-aeropuerto.dto';
import { UpdatePuertoAeropuertoDto } from './dto/update-puerto-aeropuerto.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PuertoAeropuerto } from './entities/puerto-aeropuerto.entity';

@Injectable()
export class PuertoAeropuertoService {

  constructor(@InjectRepository(PuertoAeropuerto) private puertoAeropuertoRepository:Repository<PuertoAeropuerto>){}

  findAll() {
    return this.puertoAeropuertoRepository.find();
  }

  findAllId(id: number) {
    return this.puertoAeropuertoRepository.find({where:{idModalidadPA:id}});
  }

}
