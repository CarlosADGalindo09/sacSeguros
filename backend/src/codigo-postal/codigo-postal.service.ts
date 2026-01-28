import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateCodigoPostalDto } from './dto/create-codigo-postal.dto';
import { UpdateCodigoPostalDto } from './dto/update-codigo-postal.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { CodigoPostal } from './entities/codigo-postal.entity';
import { Repository } from 'typeorm';

@Injectable()
export class CodigoPostalService {

  constructor(@InjectRepository(CodigoPostal) private codigoPostalRepository:Repository<CodigoPostal>){}

  findAll() {
    return this.codigoPostalRepository.query(`SELECT * FROM codigo_postal`);
  }

  async findOne(id: number) {
    const codigoPostalFound= await this.codigoPostalRepository.query(`SELECT * FROM codigo_postal WHERE idCodigoPostal=${id}`);

    if(!codigoPostalFound){
      throw new HttpException('El codigo postal no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    return codigoPostalFound;
  }
}
