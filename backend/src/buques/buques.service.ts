import { Injectable } from '@nestjs/common';
import { CreateBuquesDto } from './dto/create-buques.dto';
import { UpdateBuquesDto } from './dto/update-buques.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Buques } from './entities/buque.entity';

@Injectable()
export class BuquesService {

  constructor(@InjectRepository(Buques) private buqueRepository:Repository<Buques>){}

  findAll() {
    return this.buqueRepository.find();
  }

  findOne(id: number) {
    return `This action returns a #${id} buque`;
  }
}
