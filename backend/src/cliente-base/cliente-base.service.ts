import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateClienteBaseDto } from './dto/create-cliente-base.dto';
import { UpdateClienteBaseDto } from './dto/update-cliente-base.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { ClienteBase } from './entities/cliente-base.entity';
import { Repository } from 'typeorm';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { RegisterBitacoraClienteBaseDto } from './dto/register-bitacora-cliente-base';

@Injectable()
export class ClienteBaseService {

  constructor(@InjectRepository(ClienteBase) private clienteBaseRepository:Repository<ClienteBase>,
    @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

  async create(clienteBase: CreateClienteBaseDto,idUsuarioReq:number) {
    const newClienteBase= this.clienteBaseRepository.create(clienteBase);
    const clienteBaseSave=await this.clienteBaseRepository.save(newClienteBase);

    if(!clienteBaseSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'CLIENTES BASE',idAccionB:1,idRegistroB:clienteBaseSave.idClienteBase}
    return this.registerBitacora(bitacora);
  }

  findAll() {
    return this.clienteBaseRepository.query('SELECT * FROM cliente_base WHERE idEstatusCB=1');
  }

  async findOne(id: number) {
    const clienteBaseFound=await this.clienteBaseRepository.findOne({
      where:{
        idClienteBase:id,
        idEstatusCB:1
      }
    });

    if(!clienteBaseFound){
      throw new HttpException('El cliente base no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    return clienteBaseFound;
  }

  async update(id: number, clienteBase: UpdateClienteBaseDto,idUsuarioReq:number) {
    const clienteBaseFound=await this.clienteBaseRepository.findOne({
      where:{
        idClienteBase:id,
        idEstatusCB:1
      }
    });

    if(!clienteBaseFound){
      throw new HttpException('El cliente base no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const clienteBaseUpdate=Object.assign(clienteBaseFound,clienteBase);
    const clienteBaseSave= await this.clienteBaseRepository.save(clienteBaseUpdate);

    if(!clienteBaseSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'CLIENTES BASE',idAccionB:2,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  async remove(id: number,idUsuarioReq:number) {
    const clienteBaseFound=await this.clienteBaseRepository.findOne({
      where:{
        idClienteBase:id,
        idEstatusCB:1
      }
    });

    if(!clienteBaseFound){
      throw new HttpException('El cliente base no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const clienteBaseSave= await this.clienteBaseRepository.query(`UPDATE cliente_base SET idEstatusCB=0 WHERE idClienteBase=${id}`);

    if(!clienteBaseSave){
      throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'CLIENTES BASE',idAccionB:5,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  //REGISTRAR EN BITACORA
  registerBitacora(bitacora:RegisterBitacoraClienteBaseDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    return this.bitacoraRepository.save(newBitacora);
  }

}
