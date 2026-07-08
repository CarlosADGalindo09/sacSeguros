import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateMercanciasDto } from './dto/create-mercancias.dto';
import { UpdateMercanciasDto } from './dto/update-mercancias.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Mercancias } from './entities/mercancias.entity';
import { Not, Repository } from 'typeorm';
import { RegisterBitacoraMercanciasDto } from './dto/register-bitacora-mercancias.dto';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';

@Injectable()
export class MercanciasService {

  constructor(@InjectRepository(Mercancias) private mercanciaRepository:Repository<Mercancias>,
  @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

  async create(mercancia: CreateMercanciasDto,idUsuarioReq) {
    const newMercancia= this.mercanciaRepository.create(mercancia);
    const mercanciaSave=await this.mercanciaRepository.save(newMercancia);

    if(!mercanciaSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'MERCANCIAS',idAccionB:1,idRegistroB:mercanciaSave.idMercancia}
    return this.registerBitacora(bitacora);
  }

  findAll() {
    return this.mercanciaRepository.query(`SELECT *,NomTipoMercancia FROM mercancias LEFT JOIN tipo_mercancia ON mercancias.idTipoMercanciaM=tipo_mercancia.idTipoMercancia WHERE idEstatusM=1`);
  }

  async findOne(id: number) {
    const mercanciaFound=await this.mercanciaRepository.findOne({
      where:{
        idMercancia:id,
        idEstatusM:1
      }
    });
    
    if(!mercanciaFound){
      throw new HttpException('La mercancia no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    return mercanciaFound;
  }

  async update(id: number, mercancia: UpdateMercanciasDto,idUsuarioReq) {
    const mercanciaFound=await this.mercanciaRepository.findOne({
      where:{
        idMercancia:id,
        idEstatusM:1
      }
    });

    if(!mercanciaFound){
      throw new HttpException('La mercancia no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    let mercanciaNew;
    if(mercancia.excluidoM==true && mercanciaFound.excluidoM==true){
      const { excluidoM, ...cliente } = mercancia;
      mercanciaNew=cliente
    }else{
      mercanciaNew=mercancia
    }
    const { excluidoM, ...mercanciaFoundNew } = mercanciaFound;

    const mercanciaUpdate=Object.assign(mercanciaFoundNew,mercancia);
    const mercanciaSave=await this.mercanciaRepository.save(mercanciaUpdate);

    if(!mercanciaSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'MERCANCIAS',idAccionB:2,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  async remove(id: number,idUsuarioReq) {
    const mercanciaFound=await this.mercanciaRepository.findOne({
      where:{
        idMercancia:id,
        idEstatusM:1
      }
    });

    if(!mercanciaFound){
      throw new HttpException('La mercancia no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const mercanciaSave=await this.mercanciaRepository.query(`UPDATE mercancias SET idEstatusM=0 WHERE idMercancia=${id}`);

    if(!mercanciaSave){
      throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'MERCANCIAS',idAccionB:5,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  //REGISTRAR EN BITACORA
  registerBitacora(bitacora:RegisterBitacoraMercanciasDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    return this.bitacoraRepository.save(newBitacora);
  }

}
