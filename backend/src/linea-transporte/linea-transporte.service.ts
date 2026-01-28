import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateLineaTransporteDto } from './dto/create-linea-transporte.dto';
import { UpdateLineaTransporteDto } from './dto/update-linea-transporte.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { LineaTransporte } from './entities/linea-transporte.entity';
import { Repository } from 'typeorm';
import { RegisterBitacoraLineaTransporteDto } from './dto/register-bitacora-linea-transporte.dto';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';

@Injectable()
export class LineaTransporteService {

  constructor(
    @InjectRepository(LineaTransporte) private lineaTransporteRepository:Repository<LineaTransporte>,@InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

  async create(lineaTransporte: CreateLineaTransporteDto,idUsuarioReq) {
    const newLineaTRansporte= this.lineaTransporteRepository.create(lineaTransporte);
    const lineaTransporteSave=await this.lineaTransporteRepository.save(newLineaTRansporte);

    if(!lineaTransporteSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'LINEA TRANSPORTE',idAccionB:1,idRegistroB:lineaTransporteSave.idLineaTransporte}
    return this.registerBitacora(bitacora);
  }

  findAll() {
    return this.lineaTransporteRepository.query(`SELECT * FROM linea_transporte WHERE idEstatusLT=1`);
  }

  async findOne(id: number) {
    const lineaTransporteFound=await this.lineaTransporteRepository.findOne({
      where:{
        idLineaTransporte:id,
        idEstatusLT:1
      }
    });
    
    if(!lineaTransporteFound){
      throw new HttpException('La linea de transporte no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    return lineaTransporteFound;
  }

  async update(id: number, lineaTransporte: UpdateLineaTransporteDto,idUsuarioReq) {
    const lineaTransporteFound=await this.lineaTransporteRepository.findOne({
      where:{
        idLineaTransporte:id,
        idEstatusLT:1
      }
    });

    if(!lineaTransporteFound){
      throw new HttpException('La linea de transporte no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const lineaTransporteUpdate=Object.assign(lineaTransporteFound,lineaTransporte);
    const lineaTransporteSave=await this.lineaTransporteRepository.save(lineaTransporteUpdate);

    if(!lineaTransporteSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'LINEA TRANSPORTE',idAccionB:2,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  async remove(id: number,idUsuarioReq) {
    const lineaTransporteFound=await this.lineaTransporteRepository.findOne({
      where:{
        idLineaTransporte:id,
        idEstatusLT:1
      }
    });

    if(!lineaTransporteFound){
      throw new HttpException('La linea de transporte no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const lineaTransporteSave=await this.lineaTransporteRepository.query(`UPDATE linea_transporte SET idEstatusLT=0 WHERE idLineaTransporte=${id}`);

    if(!lineaTransporteSave){
      throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'LINEA TRANSPORTE',idAccionB:5,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  //REGISTRAR EN BITACORA
  registerBitacora(bitacora:RegisterBitacoraLineaTransporteDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    return this.bitacoraRepository.save(newBitacora);
  }
}
