import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateFormaPagoDto } from './dto/create-forma-pago.dto';
import { UpdateFormaPagoDto } from './dto/update-forma-pago.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FormaPago } from './entities/forma-pago.entity';

@Injectable()
export class FormaPagoService {
  constructor(
    @InjectRepository(FormaPago)
    private formaPagoRepository: Repository<FormaPago>,
  ) {}

  findAll() {
    return this.formaPagoRepository.find();
  }
}
