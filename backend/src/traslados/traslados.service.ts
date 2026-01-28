import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateTrasladosDto } from './dto/create-traslados.dto';
import { UpdateTrasladosDto } from './dto/update-traslados.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Traslados } from './entities/traslados.entity';
import { Repository } from 'typeorm';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { RegisterBitacoraTrasladosDto } from './dto/register-bitacora-traslados.dto';

@Injectable()
export class TrasladosService {

  constructor(@InjectRepository(Traslados) private trasladoRepository:Repository<Traslados>,
  @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

  async create(traslado: CreateTrasladosDto,idUsuarioReq) {
    const newTraslado= this.trasladoRepository.create(traslado);
    const trasladoSave=await this.trasladoRepository.save(newTraslado);

    if(!trasladoSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'TRASLADOS',idAccionB:1,idRegistroB:trasladoSave.idTraslado}
    return this.registerBitacora(bitacora);
  }

  findAll() {
    return this.trasladoRepository.query(`SELECT * FROM traslados WHERE idEstatusT=1`);
  }

  async findOne(id: number) {
    const trasladoFound=await this.trasladoRepository.findOne({
      where:{
        idTraslado:id,
        idEstatusT:1
      }
    });
        
    if(!trasladoFound){
      throw new HttpException('La forma de traslado no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    return trasladoFound;
  }

  async update(id: number, traslado: UpdateTrasladosDto,idUsuarioReq) {
    const trasladoFound=await this.trasladoRepository.findOne({
      where:{
        idTraslado:id,
        idEstatusT:1
      }
    });

    if(!trasladoFound){
      throw new HttpException('La forma de traslado no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const trasladoUpdate=Object.assign(trasladoFound,traslado);
    const trasladoSave=await this.trasladoRepository.save(trasladoUpdate);

    if(!trasladoSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'TRASLADOS',idAccionB:2,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  async remove(id: number,idUsuarioReq) {
    const trasladoFound=await this.trasladoRepository.findOne({
      where:{
        idTraslado:id,
        idEstatusT:1
      }
    });

    if(!trasladoFound){
      throw new HttpException('La forma de traslado no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const trasladoSave=await this.trasladoRepository.query(`UPDATE traslados SET idEstatusT=0 WHERE idTraslado=${id}`);

    if(!trasladoSave){
      throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'TRASLADOS',idAccionB:5,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  //REGISTRAR EN BITACORA
  registerBitacora(bitacora:RegisterBitacoraTrasladosDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    return this.bitacoraRepository.save(newBitacora);
  }
}
