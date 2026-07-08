import { Injectable } from '@nestjs/common';
import { CreateCoberturasDto } from './dto/create-coberturas.dto';
import { UpdateCoberturasDto } from './dto/update-coberturas.dto';

@Injectable()
export class CoberturasService {

  findAll() {
    return `This action returns all coberturas`;
  }

  findOne(id: number) {
    return `This action returns a #${id} cobertura`;
  }
}
