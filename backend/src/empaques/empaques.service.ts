import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateEmpaquesDto } from './dto/create-empaques.dto';
import { UpdateEmpaquesDto } from './dto/update-empaques.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Empaques } from './entities/empaques.entity';
import { Repository } from 'typeorm';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { RegisterBitacoraEmpaqueDto } from './dto/register-bitacora-empaque.dto';

@Injectable()
export class EmpaquesService {

  constructor(@InjectRepository(Empaques) private empaqueRepository:Repository<Empaques>,
  @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

  async create(empaque: CreateEmpaquesDto,idUsuarioReq) {
    const newEmpaque= this.empaqueRepository.create(empaque);
    const empaqueSave=await this.empaqueRepository.save(newEmpaque);

    if(!empaqueSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'EMPAQUES',idAccionB:1,idRegistroB:empaqueSave.idEmpaque}
    return this.registerBitacora(bitacora);
  }

  findAll() {
    return this.empaqueRepository.query(`SELECT * FROM empaques WHERE idEstatusE=1`);
  }

  async findOne(id: number) {
    const empaqueFound=await this.empaqueRepository.findOne({
      where:{
        idEmpaque:id,
        idEstatusE:1
      }
    });
    
    if(!empaqueFound){
      throw new HttpException('El empaque no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    return empaqueFound;
  }

  async update(id: number, empaque: UpdateEmpaquesDto,idUsuarioReq) {
    const empaqueFound=await this.empaqueRepository.findOne({
      where:{
        idEmpaque:id,
        idEstatusE:1
      }
    });

    if(!empaqueFound){
      throw new HttpException('El empaque no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const empaqueUpdate=Object.assign(empaqueFound,empaque);

    const empaqueSave=await this.empaqueRepository.save(empaqueUpdate);

    if(!empaqueSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'EMPAQUES',idAccionB:2,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  async remove(id: number,idUsuarioReq) {
    const empaqueFound=await this.empaqueRepository.findOne({
      where:{
        idEmpaque:id,
        idEstatusE:1
      }
    });

    if(!empaqueFound){
      throw new HttpException('El empaque no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const empaqueSave= this.empaqueRepository.query(`UPDATE empaques SET idEstatusE=0 WHERE idEmpaque=${id}`);

    if(!empaqueSave){
      throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'EMPAQUES',idAccionB:5,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  //REGISTRAR EN BITACORA
  registerBitacora(bitacora:RegisterBitacoraEmpaqueDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    return this.bitacoraRepository.save(newBitacora);
  }
}
