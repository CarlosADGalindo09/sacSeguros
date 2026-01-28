import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateTransportesDto } from './dto/create-transportes.dto';
import { UpdateTransportesDto } from './dto/update-transporte.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Transportes } from './entities/transportes.entity';
import { Repository } from 'typeorm';

@Injectable()
export class TransportesService {

  constructor(@InjectRepository(Transportes) private transportesRepository:Repository<Transportes>){}

  findAll() {
    return this.transportesRepository.find();
  }

  async findOne(id: number) {
    const transportesFound=await this.transportesRepository.findOneBy({idTransporte:id});

    if(!transportesFound){
      throw new HttpException('El medio de transporte no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    return transportesFound;
  }
}
