import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateTipoMercanciaDto } from './dto/create-tipo-mercancia.dto';
import { UpdateTipoMercanciaDto } from './dto/update-tipo-mercancia.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TipoMercancia } from './entities/tipo-mercancia.entity';

@Injectable()
export class TipoMercanciaService {

  constructor(@InjectRepository(TipoMercancia) private tipoMercanciaRepository:Repository<TipoMercancia>){}

  findAll() {
    return this.tipoMercanciaRepository.find();
  }

  async findOne(id: number) {
    const tipoMercanciaFound= await this.tipoMercanciaRepository.findOneBy({idTipoMercancia:id});
    
    if(!tipoMercanciaFound){
      throw new HttpException('El tipo de mercancia no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    return tipoMercanciaFound;
  }
}
