import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateRegimenFiscalDto } from './dto/create-regimen-fiscal.dto';
import { UpdateRegimenFiscalDto } from './dto/update-regimen-fiscal.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { RegimenFiscal } from './entities/regimen-fiscal.entity';
import { Repository } from 'typeorm';

@Injectable()
export class RegimenFiscalService {
  constructor(
    @InjectRepository(RegimenFiscal)
    private regimenFiscalRepository: Repository<RegimenFiscal>,
  ) {}

  findAll() {
    return this.regimenFiscalRepository.find();
  }
}
