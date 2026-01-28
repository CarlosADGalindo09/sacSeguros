import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateFormaPagoDto } from './dto/create-forma-pago.dto';
import { UpdateFormaPagoDto } from './dto/update-forma-pago.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FormaPago } from './entities/forma-pago.entity';

@Injectable()
export class FormaPagoService {

  constructor(@InjectRepository(FormaPago) private formaPagoRepository:Repository<FormaPago>){}

  findAll() {
    return this.formaPagoRepository.find();
  }

  async findOne(id: number) {
    const formaPagoFound= await this.formaPagoRepository.findOneBy({idFormaPago:id});
    
    if(!formaPagoFound){
      throw new HttpException('La forma de pago no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    return formaPagoFound;
  }
}
