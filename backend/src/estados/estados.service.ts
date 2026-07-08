import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateEstadosDto } from './dto/create-estados.dto';
import { UpdateEstadosDto } from './dto/update-estados.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Estados } from './entities/estados.entity';
import { Repository } from 'typeorm';

@Injectable()
export class EstadosService {

  constructor(@InjectRepository(Estados) private estadosRepository:Repository<Estados>){}

  findAll() {
    return this.estadosRepository.find();
  }

  findAllId(idPais:number) {
    return this.estadosRepository.find({where:{idPaisE:idPais}});
  }

  findOneId(idEstado:number) {
    return this.estadosRepository.findOneBy({idEstado:idEstado});
  }
}
