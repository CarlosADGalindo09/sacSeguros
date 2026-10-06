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

}
