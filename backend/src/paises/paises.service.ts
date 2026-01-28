import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreatePaisesDto } from './dto/create-paises.dto';
import { UpdatePaisesDto } from './dto/update-paises.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Paises } from './entities/paises.entity';
import { Repository } from 'typeorm';

@Injectable()
export class PaisesService {

  constructor(@InjectRepository(Paises) private paisesRepository:Repository<Paises>){}

  findAll() {
    return this.paisesRepository.find();
  }

  async findOne(id: number) {

    const paisesFound= await this.paisesRepository.findOneBy({idPais:id});

    if(!paisesFound){
      throw new HttpException('El pais no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    return paisesFound;
  }
}
