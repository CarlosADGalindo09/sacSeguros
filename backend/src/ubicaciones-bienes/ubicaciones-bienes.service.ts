import { Injectable } from '@nestjs/common';
import { CreateUbicacionesBienesDto } from './dto/create-ubicaciones-bienes.dto';
import { UpdateUbicacionesBienesDto } from './dto/update-ubicaciones-bienes.dto';
import { UbicacionesBienes } from './entities/ubicaciones-bienes.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, LessThan, Repository } from 'typeorm';

@Injectable()
export class UbicacionesBienesService {

  constructor(@InjectRepository(UbicacionesBienes) private ubicacionBienesRepository:Repository<UbicacionesBienes>){}

  findAll() {
    return this.ubicacionBienesRepository.find();
  }

  findAllId(idTransporte: number) {

    //MARITIMO
    if(idTransporte===1){
      return this.ubicacionBienesRepository.find({where:{idUbicacionBien:LessThan(6)}});
    //FERROVIARIO
    }else if(idTransporte===2){
      return this.ubicacionBienesRepository.find(
        {
          where:{
            idUbicacionBien:
              Between(7,13)
          }
        });
    //AEREO
    }else if(idTransporte===3){
      return this.ubicacionBienesRepository.find(
        {
          where:[
            { idUbicacionBien: 1 },
            { idUbicacionBien: 8 },
            { idUbicacionBien: Between(14,16) }
          ]
        });
    //TERRESTRE
    }else if(idTransporte===4){
      return this.ubicacionBienesRepository.find(
        {
          where:{
            idUbicacionBien:
              Between(7,10)
          }
        });
    }

    
  }
}
