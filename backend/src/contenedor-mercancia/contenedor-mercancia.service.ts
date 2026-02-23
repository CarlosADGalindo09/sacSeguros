import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateContenedorMercanciaDto } from './dto/create-contenedor-mercancia.dto';
import { UpdateContenedorMercanciaDto } from './dto/update-contenedor-mercancia.dto';
import { RegisterBitacoraContenedorMercanciaDto } from './dto/register-bitacora-contenedor-mercancia.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { ContenedorMercancia } from './entities/contenedor-mercancia.entity';
import { Repository } from 'typeorm';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { Seguros } from 'src/seguros/entities/seguros.entity';

@Injectable()
export class ContenedorMercanciaService {

  constructor(@InjectRepository(ContenedorMercancia) private contenedorMercanciaRepository:Repository<ContenedorMercancia>,
  @InjectRepository(Seguros) private segurosRepository:Repository<Seguros>,
  @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

  async create(contenedorMercancia: CreateContenedorMercanciaDto,idUsuarioReq:number) {
    const newContenedorMercancia= this.contenedorMercanciaRepository.create(contenedorMercancia);
    const contenedorMercanciaSave=await this.contenedorMercanciaRepository.save(newContenedorMercancia);

    if(!contenedorMercanciaSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'SEGUROS CONTENEDOR MERCANCIA',idAccionB:1,idRegistroB:contenedorMercanciaSave.idContenedorSeguroMer}
    return this.registerBitacora(bitacora);
  }

  findAllAdd(idUsuarioReq: number) {
    return this.contenedorMercanciaRepository.query(`SELECT *,nomContenedor FROM contenedor_mercancia INNER JOIN contenedores ON contenedor_mercancia.idContenedorCSM=contenedores.idContenedor WHERE idUsuarioCSM=${idUsuarioReq} AND idSeguroCSM=0`);
  }

  findAll(id: number) {
    return this.contenedorMercanciaRepository.query(`SELECT * FROM contenedor_mercancia WHERE idSeguroCSM=${id}`);
  }

  async findOneContenedor(numContenedor: string) {
    const existeContenedorMercancia = await this.contenedorMercanciaRepository.query(`SELECT fechaAltaSeg from contenedor_mercancia LEFT JOIN seguros ON contenedor_mercancia.idSeguroCSM=seguros.idSeguro WHERE numContenedorCSM='${numContenedor}'`);

    const datoFecha=existeContenedorMercancia[0]?.fechaAltaSeg || null;

    if(datoFecha!==null){
      return datoFecha;
    }

    const existeContenedorContenedor = await this.segurosRepository.findOneBy({numContenedorSeg:numContenedor});

    if(existeContenedorContenedor){
      return existeContenedorContenedor.fechaAltaSeg;
    }

    return false;

  }

  async update(id: number, contenedorMercancia: UpdateContenedorMercanciaDto,idUsuarioReq:number) {
    const contenedorMercanciaFound=await this.contenedorMercanciaRepository.findOneBy({idContenedorSeguroMer:id});

    if(!contenedorMercanciaFound){
      throw new HttpException('El contenedor mercancia no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const contenedorMercanciaUpdate=Object.assign(contenedorMercanciaFound,contenedorMercancia);
    const contenedorMercanciaSave= await this.contenedorMercanciaRepository.save(contenedorMercanciaUpdate);

    if(!contenedorMercanciaSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'SEGUROS CONTENEDOR MERCANCIA',idAccionB:2,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  async remove(id: number,idUsuarioReq:number) {
    const contenedorMercanciaFound=await this.contenedorMercanciaRepository.findOneBy({idContenedorSeguroMer:id});

    if(!contenedorMercanciaFound){
      throw new HttpException('El contenedor mercancia no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const contenedorMercanciaSave= await this.contenedorMercanciaRepository.query(`DELETE FROM contenedor_mercancia WHERE idContenedorSeguroMer=${id}`);

    if(!contenedorMercanciaSave){
      throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'SEGUROS CONTENEDOR MERCANCIA',idAccionB:5,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }
    
  //REGISTRAR EN BITACORA
  registerBitacora(bitacora:RegisterBitacoraContenedorMercanciaDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    return this.bitacoraRepository.save(newBitacora);
  }
}
