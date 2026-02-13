import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateDistribuidorClienteDto } from './dto/create-distribuidor-cliente.dto';
import { UpdateDistribuidorClienteDto } from './dto/update-distribuidor-cliente.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DistribuidorCliente } from './entities/distribuidor-cliente.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { RegisterBitacoraDomicilioClienteDto } from 'src/domicilio-cliente/dto/register-bitacora-domicilio-cliente.dto';

@Injectable()
export class DistribuidorClienteService {

  constructor(@InjectRepository(DistribuidorCliente) private distribuidorClienteRepository: Repository<DistribuidorCliente>,
  @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

  async create(distribuidorCliente: CreateDistribuidorClienteDto,idUsuarioReq:number) {
    
    const distribuidorClienteFound=await this.distribuidorClienteRepository.findOne({
      where:{
        idDistribuidorDC:distribuidorCliente.idDistribuidorDC,
        idClienteDC:distribuidorCliente.idClienteDC
      } 
    });

    if(distribuidorClienteFound){
      throw new HttpException('El distribuidor ya existe', HttpStatus.CONFLICT);//codigo 403
    }

    const newDistribuidorCliente= this.distribuidorClienteRepository.create(distribuidorCliente);
    const distribuidorClienteSave=await this.distribuidorClienteRepository.save(newDistribuidorCliente);

    if(!distribuidorClienteSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'DISTRIBUIDORES CLIENTES',idAccionB:1,idRegistroB:distribuidorClienteSave.idDistribuidorCliente}

    return this.registerBitacora(bitacora);
  }

  findAll(idClienteDC:number) {
    return this.distribuidorClienteRepository.query(`SELECT *,nomDistribuidor,cuotaBasicaNormalD,cuotaBasicaVariosD,cuotaTodoRiesgoNormalD,cuotaTodoRiesgoVariosD FROM distribuidor_cliente LEFT JOIN distribuidores ON distribuidor_cliente.idDistribuidorDC=distribuidores.idDistribuidor WHERE idClienteDC=${idClienteDC}`);
  }

  async remove(id: number,idUsuarioReq:number) {
    const distribuidorClienteFound=await this.distribuidorClienteRepository.findOneBy({idDistribuidorCliente:id});

    if(!distribuidorClienteFound){
      throw new HttpException('El distribuidor no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const distribuidorClienteSave= await this.distribuidorClienteRepository.query(`DELETE FROM distribuidor_cliente WHERE idDistribuidorCliente=${id}`);

    if(!distribuidorClienteSave){
      throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'DISTRIBUIDORES CLIENTES',idAccionB:5,idRegistroB:id}

    return this.registerBitacora(bitacora);
  }
  
  //REGISTRAR EN BITACORA
  registerBitacora(bitacora:RegisterBitacoraDomicilioClienteDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    return this.bitacoraRepository.save(newBitacora);
  }
}
