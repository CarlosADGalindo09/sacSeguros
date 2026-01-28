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

  async findOne(id: number) {
    const estadosFound= await this.estadosRepository.findOneBy({idEstado:id});

    if(!estadosFound){
      throw new HttpException('El estado no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    return estadosFound;
  }
}
