import { Injectable } from '@nestjs/common';
import { CreateDeduciblesDto } from './dto/create-deducibles.dto';
import { UpdateDeduciblesDto } from './dto/update-deducibles.dto';

@Injectable()
export class DeduciblesService {
  
  findAll() {
    return `This action returns all deducibles`;
  }

  findOne(id: number) {
    return `This action returns a #${id} deducible`;
  }

}
