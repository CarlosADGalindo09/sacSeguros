import { Injectable } from '@nestjs/common';
import { CreateMotivoCancelacionDto } from './dto/create-motivo-cancelacion.dto';
import { UpdateMotivoCancelacionDto } from './dto/update-motivo-cancelacion.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MotivoCancelacion } from './entities/motivo-cancelacion.entity';

@Injectable()
export class MotivoCancelacionService {
  constructor(
    @InjectRepository(MotivoCancelacion)
    private motivoCancelacionRepository: Repository<MotivoCancelacion>,
  ) {}

  findAll() {
    return this.motivoCancelacionRepository.find();
  }
}
