import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateEmbarquesDto } from './dto/create-embarques.dto';
import { UpdateEmbarquesDto } from './dto/update-embarques.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Embarques } from './entities/embarques.entity';
import { Repository } from 'typeorm';

@Injectable()
export class EmbarquesService {
  constructor(
    @InjectRepository(Embarques)
    private embarquesRepository: Repository<Embarques>,
  ) {}

  findAll() {
    return this.embarquesRepository.find();
  }
}
