import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateContenedoresDto } from './dto/create-contenedores.dto';
import { UpdateContenedoresDto } from './dto/update-contenedores.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Contenedores } from './entities/contenedores.entity';
import { Repository } from 'typeorm';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { RegisterBitacoraContenedorDto } from './dto/register-bitacora-contenedor.dto';

@Injectable()
export class ContenedoresService {

  constructor(@InjectRepository(Contenedores) private contenedorRepository: Repository<Contenedores>,@InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

  async create(contenedor: CreateContenedoresDto,idUsuarioReq) {
    const newContenedor= this.contenedorRepository.create(contenedor);
    const contenedorSave=await this.contenedorRepository.save(newContenedor);

    if(!contenedorSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'CONTENEDORES',idAccionB:1,idRegistroB:contenedorSave.idContenedor}
    return this.registerBitacora(bitacora);
  }

  findAll() {
    return this.contenedorRepository.query(`SELECT * FROM contenedores WHERE idEstatusC=1 AND idContenedor>35`);
  }

  findAllId(id: number) {
    //CONTENEDORES SAFELINK
    if(id===1){
      return this.contenedorRepository.query(`SELECT * FROM contenedores WHERE idEstatusC=1 AND idContenedor<36`);
    //CONTENEDORES APAR
    }else{
      return this.contenedorRepository.query(`SELECT * FROM contenedores WHERE idEstatusC=1 AND idContenedor>35`);
    }
    
  }

  async findOneId(id: number) {
    const contenedorFound=await this.contenedorRepository.findOne({
      where:{
        idContenedor:id,
        idEstatusC:1
      }
    });

    if(!contenedorFound){
      throw new HttpException('El contenedor no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    return contenedorFound;
  }

  async update(id: number, contenedor: UpdateContenedoresDto,idUsuarioReq) {

    const contenedorFound=await this.contenedorRepository.findOne({
      where:{
        idContenedor:id,
        idEstatusC:1
      }
    });

    if(!contenedorFound){
      throw new HttpException('El contenedor no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const contenedorUpdate=Object.assign(contenedorFound,contenedor);
    const contenedorSave= await this.contenedorRepository.save(contenedorUpdate);

    if(!contenedorSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'CONTENEDORES',idAccionB:2,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  async remove(id: number,idUsuarioReq) {

    const contenedorFound=await this.contenedorRepository.findOne({
      where:{
        idContenedor:id,
        idEstatusC:1
      }
    });

    if(!contenedorFound){
      throw new HttpException('El contenedor no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const contenedorSave= await this.contenedorRepository.query(`UPDATE contenedores SET idEstatusC=0 WHERE idContenedor=${id}`);

    if(!contenedorSave){
      throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'CONTENEDORES',idAccionB:5,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  //REGISTRAR EN BITACORA
  registerBitacora(bitacora:RegisterBitacoraContenedorDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    return this.bitacoraRepository.save(newBitacora);
  }
}
