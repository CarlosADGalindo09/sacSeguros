import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateTipoCambioDto } from './dto/create-tipo-cambio.dto';
import { UpdateTipoCambioDto } from './dto/update-tipo-cambio.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { TipoCambio } from './entities/tipo-cambio.entity';
import { Repository } from 'typeorm';
import { RegisterBitacoraTipoCambioDto } from './dto/register-bitacora-tipo-cambio.dto';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';

@Injectable()
export class TipoCambioService {

  constructor(@InjectRepository(TipoCambio) private tipoCambioRepository:Repository<TipoCambio>,
  @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

  async create(tipoCambio: CreateTipoCambioDto,idUsuarioReq) {    
    let fechaHoy=new Date();
    let fecha=fechaHoy.toISOString().split('T')[0];

    const tipoCambioFound = await this.tipoCambioRepository.findOne({
      where:{
        idMonedaTC:tipoCambio.idMonedaTC,
        fechaAltaTC:fecha,
        idEstatusTC:1
      }
    });

    if(tipoCambioFound){
      throw new HttpException('Ya se agrego el tipo de cambio para hoy', HttpStatus.CONFLICT);//codigo 409
    } 

    const pru=await this.tipoCambioRepository.query(`UPDATE tipo_cambio SET idEstatusTC=0 WHERE idMonedaTC=${tipoCambio.idMonedaTC} ORDER BY idTipoCambio DESC LIMIT 1`);

    const {idMonedaTC,importeTC}=tipoCambio

    const addTipoCambio={idMonedaTC:idMonedaTC,importeTC:importeTC,idUsuarioTC:idUsuarioReq}

    const newTipoCambio = this.tipoCambioRepository.create(addTipoCambio);
    const tipoCambioSave=await this.tipoCambioRepository.save(newTipoCambio);

    if(!tipoCambioSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'TIPO CAMBIO',idAccionB:1,idRegistroB:tipoCambioSave.idTipoCambio}
    return this.registerBitacora(bitacora);
  }

  findAll() {
    return this.tipoCambioRepository.query(`SELECT idTipoCambio,nomMoneda,importeTC,fechaAltaTC,idEstatusTC FROM tipo_cambio INNER JOIN monedas ON tipo_cambio.idMonedaTC=monedas.idMoneda WHERE fechaAltaTC>=CURDATE() - INTERVAL 7 DAY AND fechaAltaTC<CURDATE() + INTERVAL 1 DAY ORDER BY idEstatusTC DESC,fechaAltaTC DESC`);
  }

  findAllCalculoCertificado() {
    return this.tipoCambioRepository.findBy({idEstatusTC:1});
  }

  async findOne(id: number) {

    const tipoCambioFound = await this.tipoCambioRepository.query(`SELECT idTipoCambio,nomMoneda,importeTC,fechaAltaTC FROM tipo_cambio INNER JOIN monedas ON tipo_cambio.idMonedaTC=monedas.idMoneda WHERE idTipoCambio=${id} AND idEstatusTC=1 LIMIT 1`);

    if(!tipoCambioFound){
      throw new HttpException('El tipo de cambio no existe', HttpStatus.NOT_FOUND);//codigo 409
    }

    return tipoCambioFound;
  }

  async remove(id: number,idUsuarioReq) {
    
    const tipoCambioFound = await this.tipoCambioRepository.findOneBy({idTipoCambio:id});

    if(!tipoCambioFound){
      throw new HttpException('El tipo de cambio no existe', HttpStatus.NOT_FOUND);//codigo 409
    }

    const tipoCambioSave=await this.tipoCambioRepository.query(`UPDATE tipo_cambio SET idEstatusTC=0 WHERE idTipoCambio=${id}`);

    if(!tipoCambioSave){
      throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'TIPO CAMBIO',idAccionB:3,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  //REGISTRAR EN BITACORA
  registerBitacora(bitacora:RegisterBitacoraTipoCambioDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    return this.bitacoraRepository.save(newBitacora);
  }
}
