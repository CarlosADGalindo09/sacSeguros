import { Injectable } from '@nestjs/common';
import { CreateProcesoDto } from './dto/create-proceso.dto';
import { UpdateProcesoDto } from './dto/update-proceso.dto';
import { Proceso } from './entities/proceso.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class ProcesoService {

  constructor(@InjectRepository(Proceso) private procesoRepository:Repository<Proceso>){}

  findOne(id: number) {
    return this.procesoRepository.findOneBy({idProceso:1});
  }

  update(id: number, updateProcesoDto: UpdateProcesoDto) {
    return `This action updates a #${id} proceso`;
  }

}
