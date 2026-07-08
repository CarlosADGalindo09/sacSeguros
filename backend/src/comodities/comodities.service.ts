import { Injectable } from '@nestjs/common';
import { CreateComodityDto } from './dto/create-comodity.dto';
import { UpdateComodityDto } from './dto/update-comodity.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comodities } from './entities/comodity.entity';

@Injectable()
export class ComoditiesService {

  constructor(@InjectRepository(Comodities) private comoditiesRepository:Repository<Comodities>){}

  findAll(idSolicitud:number) {
    //CARGA NORMAL
    if(idSolicitud===17980){
      return this.comoditiesRepository.find();
    //CARGA DEDUCIBLE 0%
    }else{
      return this.comoditiesRepository.find({where:{cargaDeducible:1}});
    }
  
  }
}
