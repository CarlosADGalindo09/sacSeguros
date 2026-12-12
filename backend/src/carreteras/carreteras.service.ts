import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateCarreterasDto } from './dto/create-carreteras.dto';
import { UpdateCarreterasDto } from './dto/update-carreteras.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Carreteras } from './entities/carreteras.entity';
import { Repository } from 'typeorm';

@Injectable()
export class CarreterasService {
  constructor(
    @InjectRepository(Carreteras)
    private carreterasRepository: Repository<Carreteras>,
  ) {}

  findAll() {
    return this.carreterasRepository.find();
  }
}
