import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateMonedasDto } from './dto/create-monedas.dto';
import { UpdateMonedasDto } from './dto/update-monedas.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Monedas } from './entities/monedas.entity';
import { Equal, LessThan, Not, Repository } from 'typeorm';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { RegisterBitacoraMonedasDto } from './dto/register-bitacora-monedas.dto';

@Injectable()
export class MonedasService {

  constructor(@InjectRepository(Monedas) private monedasRepository:Repository<Monedas>,
  @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

  async create(moneda: CreateMonedasDto,idUsuarioReq) {
    let codigoNew=moneda.codigoM;

    const monedaFound=await this.monedasRepository.findOne({
      where:{
        codigoM:codigoNew,
        idEstatusM:1
      }
    });

    if(monedaFound){
      throw new HttpException('Ya existe el codigo', HttpStatus.CONFLICT);//codigo 409
    }

    const newMoneda = this.monedasRepository.create(moneda);
    const monedasSave=await this.monedasRepository.save(newMoneda);

    if(!monedasSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'MONEDAS',idAccionB:1,idRegistroB:monedasSave.idMoneda}
    return this.registerBitacora(bitacora);
  }

  findAll() {
    return this.monedasRepository.query(`SELECT * FROM monedas WHERE idEstatusM=1`);
  }

  async findAllId(idTipoSolicitud: number) {

    if(idTipoSolicitud===1){
      return this.monedasRepository.find({
        where:{
          idEstatusM:1
        }
      });
    }else{
      return this.monedasRepository.find({
        where:{
          idMoneda:LessThan(3),
          idEstatusM:1
        }
      });
    }
  }

  async update(id: number, moneda: UpdateMonedasDto,idUsuarioReq) {

    let codigoNew=moneda.codigoM;

    const monedaFoundCodigo=await this.monedasRepository.findOne({
      where:{
        codigoM:codigoNew,
        idMoneda:Not(Equal(id)),
        idEstatusM:1
      }
    });

    if(monedaFoundCodigo){
      throw new HttpException('Ya existe el codigo', HttpStatus.CONFLICT);//codigo 409
    }

    const monedaFound=await this.monedasRepository.findOne({
      where:{
        idMoneda:id,
        idEstatusM:1
      }
    });

    if(!monedaFound){
      throw new HttpException('La moneda no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const monedaUpdate=Object.assign(monedaFound,moneda);
    const monedasSave=await this.monedasRepository.save(monedaUpdate);

    if(!monedasSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'MONEDAS',idAccionB:2,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  async remove(id: number,idUsuarioReq) {

    const monedaFound=await this.monedasRepository.findOne({
      where:{
        idMoneda:id,
        idEstatusM:1
      }
    });

    if(!monedaFound){
      throw new HttpException('La moneda no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const monedasSave=await this.monedasRepository.query(`UPDATE monedas SET idEstatusM=0 WHERE idMoneda=${id}`);

    if(!monedasSave){
      throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'MONEDAS',idAccionB:5,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  //REGISTRAR EN BITACORA
    registerBitacora(bitacora:RegisterBitacoraMonedasDto){
      const newBitacora= this.bitacoraRepository.create(bitacora);
      return this.bitacoraRepository.save(newBitacora);
    }
}
