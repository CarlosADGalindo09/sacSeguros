import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateComisionistasDto } from './dto/create-comisionistas.dto';
import { UpdateComisionistasDto } from './dto/update-comisionistas.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Comisionistas } from './entities/comisionistas.entity';
import { Repository } from 'typeorm';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { RegisterBitacoraComisionistasDto } from './dto/register-bitacora-comisionistas.dto';

@Injectable()
export class ComisionistasService {

  constructor(@InjectRepository(Comisionistas) private comisionistaRepository:Repository<Comisionistas>,
        @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

  async create(comisionista: CreateComisionistasDto,idUsuarioReq:number) {
    const newComisionista= this.comisionistaRepository.create(comisionista);
        const comisionistaSave=await this.comisionistaRepository.save(newComisionista);
    
        if(!comisionistaSave){
          throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
        }
    
        const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'COMISIONISTAS',idAccionB:1,idRegistroB:comisionistaSave.idComisionista}
        return this.registerBitacora(bitacora);
  }

  findAll() {
    return this.comisionistaRepository.query('SELECT * FROM comisionistas WHERE idEstatusC=1');
  }

  async findOne(id: number) {
    const comisionistaFound=await this.comisionistaRepository.findOne({
      where:{
        idComisionista:id,
        idEstatusC:1
      }
    });

    if(!comisionistaFound){
      throw new HttpException('El comisionista no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    return comisionistaFound;
  }

  async update(id: number, comisionista: UpdateComisionistasDto,idUsuarioReq:number) {
    const comisionistaFound=await this.comisionistaRepository.findOne({
      where:{
        idComisionista:id,
        idEstatusC:1
      }
    });

    if(!comisionistaFound){
      throw new HttpException('El comisionista no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const comisionistaUpdate=Object.assign(comisionistaFound,comisionista);
    const comisionistaSave= await this.comisionistaRepository.save(comisionistaUpdate);

    if(!comisionistaSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'COMISIONISTAS',idAccionB:2,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  async remove(id: number,idUsuarioReq:number) {
    const comisionistaFound=await this.comisionistaRepository.findOne({
      where:{
        idComisionista:id,
        idEstatusC:1
      }
    });

    if(!comisionistaFound){
      throw new HttpException('El comisionista no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const comisionistaSave= await this.comisionistaRepository.query(`UPDATE comisionistas SET idEstatusC=0 WHERE idComisionista=${id}`);

    if(!comisionistaSave){
      throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'COMISIONISTAS',idAccionB:5,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  //REGISTRAR EN BITACORA
  registerBitacora(bitacora:RegisterBitacoraComisionistasDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    return this.bitacoraRepository.save(newBitacora);
  }
}
