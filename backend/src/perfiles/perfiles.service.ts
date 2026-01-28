import { Injectable } from '@nestjs/common';
import { CreatePerfilesDto } from './dto/create-perfiles.dto';
import { UpdatePerfilesDto } from './dto/update-perfiles.dto';

@Injectable()
export class PerfilesService {
  create(createPerfilesDto: CreatePerfilesDto) {
    return 'This action adds a new perfile';
  }

  findAll() {
    return `This action returns all perfiles`;
  }

  findOne(id: number) {
    return `This action returns a #${id} perfile`;
  }

  update(id: number, updatePerfilesDto: UpdatePerfilesDto) {
    return `This action updates a #${id} perfile`;
  }

  remove(id: number) {
    return `This action removes a #${id} perfile`;
  }
}
