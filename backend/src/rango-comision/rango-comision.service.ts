import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateRangoComisionDto } from './dto/create-rango-comision.dto';
import { UpdateRangoComisionDto } from './dto/update-rango-comision.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RangoComision } from './entities/rango-comision.entity';

@Injectable()
export class RangoComisionService {

  constructor(
    @InjectRepository(RangoComision) private rangoComisionesRepository:Repository<RangoComision>
  ){}

  async create(rangoComision: CreateRangoComisionDto,idUsuarioReq:number) {
    const newRangoComision= this.rangoComisionesRepository.create(rangoComision);
    const rangoComisionSave=await this.rangoComisionesRepository.save(newRangoComision);

    if(!rangoComisionSave){
      throw new HttpException('Error al registrar el rango de comision', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    return rangoComisionSave;
  }

  findAllAdd(idUsuarioReq:number) {
    //return this.rangoComisionesRepository.query(`SELECT * FROM rango_comision WHERE idUsuarioRC=${idUsuarioReq} `);
    return this.rangoComisionesRepository.find({
      where:{
        idUsuarioRC:idUsuarioReq
      }
    });
  }

  findAll(id: number) {
    //return this.rangoComisionesRepository.query(`SELECT * FROM rango_comision WHERE idComisionRC=${id} `);
    return this.rangoComisionesRepository.find({
      where:{
        idComisionRC:id
      }
    });
  }

  async update(id: number, rangoComision: UpdateRangoComisionDto,idUsuarioReq:number) {
    const rangoComisionFound=await this.rangoComisionesRepository.findOneBy({idRangoComision:id});

    if(!rangoComisionFound){
      throw new HttpException('El rango de la comision no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const rangoComisionUpdate=Object.assign(rangoComisionFound,rangoComision);
    const rangoComisionSave= await this.rangoComisionesRepository.save(rangoComisionUpdate);

    if(!rangoComisionSave){
      throw new HttpException('Error al actualizar  el rango de comision', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    return rangoComisionSave;
  }

  async remove(id: number,idUsuarioReq:number) {
    const rangoComisionFound=await this.rangoComisionesRepository.findOneBy({idRangoComision:id});

    if(!rangoComisionFound){
      throw new HttpException('El rango de la comision no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const rangoComisionSave= await this.rangoComisionesRepository.query(`DELETE FROM rango_comision WHERE idRangoComision=${id}`);

    if(!rangoComisionSave){
      throw new HttpException('Error al eliminar el rango de comision', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    return rangoComisionSave;
  }
}
