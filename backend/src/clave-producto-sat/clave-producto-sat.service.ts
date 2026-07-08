import { Injectable } from '@nestjs/common';
import { CreateClaveProductoSatDto } from './dto/create-clave-producto-sat.dto';
import { UpdateClaveProductoSatDto } from './dto/update-clave-producto-sat.dto';
import { ClaveProductoSat } from './entities/clave-producto-sat.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class ClaveProductoSatService {

  constructor(@InjectRepository(ClaveProductoSat) private claveProductoSatRepository:Repository<ClaveProductoSat>){}

  findAll() {
    return this.claveProductoSatRepository.find();
  }

  findOne(id: number) {
    return `This action returns a #${id} claveProductoSat`;
  }
}
