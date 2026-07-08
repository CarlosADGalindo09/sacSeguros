import { Injectable } from '@nestjs/common';
import { CreateUsoCfdiDto } from './dto/create-uso-cfdi.dto';
import { UpdateUsoCfdiDto } from './dto/update-uso-cfdi.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsoCfdi } from './entities/uso-cfdi.entity';

@Injectable()
export class UsoCfdiService {

  constructor(@InjectRepository(UsoCfdi) private usoCfdiRepository:Repository<UsoCfdi>){}

  findAll() {
    return this.usoCfdiRepository.find();
  }

  findOne(id: number) {
    return `This action returns a #${id} usoCfdi`;
  }

}
