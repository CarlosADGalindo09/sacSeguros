import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Monedas } from './entities/monedas.entity';
import { Repository } from 'typeorm';

@Injectable()
export class MonedasService {
  constructor(
    @InjectRepository(Monedas) private monedasRepository: Repository<Monedas>,
  ) {}

  findAll() {
    return this.monedasRepository.query(
      `SELECT * FROM monedas WHERE idEstatusM=1`,
    );
  }
}
