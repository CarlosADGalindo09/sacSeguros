import { Injectable } from '@nestjs/common';
import { CreatePerfilesDto } from './dto/create-perfiles.dto';
import { UpdatePerfilesDto } from './dto/update-perfiles.dto';

@Injectable()
export class PerfilesService {
  findAll() {
    return `This action returns all perfiles`;
  }

  findOne(id: number) {
    return `This action returns a #${id} perfile`;
  }
}
