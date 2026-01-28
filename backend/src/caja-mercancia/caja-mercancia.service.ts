import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateCajaMercanciaDto } from './dto/create-caja-mercancia.dto';
import { UpdateCajaMercanciaDto } from './dto/update-caja-mercancia.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { CajaMercancia } from './entities/caja-mercancia.entity';
import { Repository } from 'typeorm';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { RegisterBitacoraCajaMercanciaDto } from './dto/register-bitacora-caja-mercancia.dto';

@Injectable()
export class CajaMercanciaService {

  constructor(@InjectRepository(CajaMercancia) private cajaMercanciaRepository:Repository<CajaMercancia>,
          @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

  async create(cajaMercancia: CreateCajaMercanciaDto,idUsuarioReq:number) {
    const newCajaMercancia= this.cajaMercanciaRepository.create(cajaMercancia);
    const cajaMercanciaSave=await this.cajaMercanciaRepository.save(newCajaMercancia);

    if(!cajaMercanciaSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'SEGUROS CAJA MERCANCIA',idAccionB:1,idRegistroB:cajaMercanciaSave.idCajaSeguroMer}
    return this.registerBitacora(bitacora);
  }

  findAllAdd(idUsuarioReq: number) {
    return this.cajaMercanciaRepository.query(`SELECT * FROM caja_mercancia WHERE idUsuarioCSM=${idUsuarioReq}`);
  }

  findAll(id: number) {
    return this.cajaMercanciaRepository.query(`SELECT * FROM caja_mercancia WHERE idSeguroCSM=${id}`);
  }

  async update(id: number, cajaMercancia: UpdateCajaMercanciaDto,idUsuarioReq:number) {
    const cajaMercanciaFound=await this.cajaMercanciaRepository.findOneBy({idCajaSeguroMer:id});

    if(!cajaMercanciaFound){
      throw new HttpException('El caja mercancia no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const cajaMercanciaUpdate=Object.assign(cajaMercanciaFound,cajaMercancia);
    const cajaMercanciaSave= await this.cajaMercanciaRepository.save(cajaMercanciaUpdate);

    if(!cajaMercanciaSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'SEGUROS CAJA MERCANCIA',idAccionB:2,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  async remove(id: number,idUsuarioReq:number) {
    const cajaMercanciaFound=await this.cajaMercanciaRepository.findOneBy({idCajaSeguroMer:id});

    if(!cajaMercanciaFound){
      throw new HttpException('La caja mercancia no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const cajaMercanciaSave= await this.cajaMercanciaRepository.query(`DELETE FROM caja_mercancia WHERE idCajaSeguroMer=${id}`);

    if(!cajaMercanciaSave){
      throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'SEGUROS CAJA MERCANCIA',idAccionB:5,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }
  
  //REGISTRAR EN BITACORA
  registerBitacora(bitacora:RegisterBitacoraCajaMercanciaDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    return this.bitacoraRepository.save(newBitacora);
  }
}
