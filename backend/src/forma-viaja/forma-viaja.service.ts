import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateFormaViajaDto } from './dto/create-forma-viaja.dto';
import { UpdateFormaViajaDto } from './dto/update-forma-viaja.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { FormaViaja } from './entities/forma-viaja.entity';
import { Repository } from 'typeorm';
import { RegisterBitacoraFormaViajaDto } from './dto/register-bitacora-forma-viaja.dto';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';

@Injectable()
export class FormaViajaService {

  constructor(@InjectRepository(FormaViaja) private formaViajaRepository:Repository<FormaViaja>,
  @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

  async create(formaViaja: CreateFormaViajaDto,idUsuarioReq) {
    const newFormaViaja= this.formaViajaRepository.create(formaViaja);
    const formaViajaSave=await this.formaViajaRepository.save(newFormaViaja);

    if(!formaViajaSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'FORMA VIAJA',idAccionB:1,idRegistroB:formaViajaSave.idFormaViaja}
    return this.registerBitacora(bitacora);
  }

  findAll() {
    return this.formaViajaRepository.query(`SELECT * FROM forma_viaja WHERE idEstatusFV=1`);
  }

  async findOne(id: number) {
    const formaViajaFound=await this.formaViajaRepository.findOne({
      where:{
        idFormaViaja:id,
        idEstatusFV:1
      }
    });
    
    if(!formaViajaFound){
      throw new HttpException('La forma en que viaja la mercancia no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    return formaViajaFound;
  }

  async update(id: number, formaViaja: UpdateFormaViajaDto,idUsuarioReq) {
    const formaViajaFound=await this.formaViajaRepository.findOne({
      where:{
        idFormaViaja:id,
        idEstatusFV:1
      }
    });

    if(!formaViajaFound){
      throw new HttpException('La forma en que viaja la mercancia no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const formaViajaUpdate=Object.assign(formaViajaFound,formaViaja);
    const formaViajaSave= await this.formaViajaRepository.save(formaViajaUpdate);

    if(!formaViajaSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'FORMA VIAJA',idAccionB:2,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  async remove(id: number,idUsuarioReq) {
    const formaViajaFound=await this.formaViajaRepository.findOne({
      where:{
        idFormaViaja:id,
        idEstatusFV:1
      }
    });

    if(!formaViajaFound){
      throw new HttpException('La forma en que viaja la mercancia no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const formaViajaSave=await this.formaViajaRepository.query(`UPDATE forma_viaja SET idEstatusFV=0 WHERE idFormaViaja=${id}`);

    if(!formaViajaSave){
      throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'FORMA VIAJA',idAccionB:5,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  //REGISTRAR EN BITACORA
  registerBitacora(bitacora:RegisterBitacoraFormaViajaDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    return this.bitacoraRepository.save(newBitacora);
  }
}
