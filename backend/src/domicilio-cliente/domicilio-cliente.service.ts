import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateDomicilioClienteDto } from './dto/create-domicilio-cliente.dto';
import { UpdateDomicilioClienteDto } from './dto/update-domicilio-cliente.dto';
import { RegisterBitacoraDomicilioClienteDto } from './dto/register-bitacora-domicilio-cliente.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { DomicilioCliente } from './entities/domicilio-cliente.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';

@Injectable()
export class DomicilioClienteService {

  constructor(@InjectRepository(DomicilioCliente) private domicilioClienteRepository:Repository<DomicilioCliente>,
        @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

  async create(domicilioCliente: CreateDomicilioClienteDto,idUsuarioReq:number) {

    if(domicilioCliente.defaultDC===true){
      await this.domicilioClienteRepository.update(
        { idClienteDC: domicilioCliente.idClienteDC }, // Criterio: donde el ID esté en la lista userIds
        { defaultDC: false} // Valores a actualizar
      );
    }

    const newDomicilioCliente= this.domicilioClienteRepository.create(domicilioCliente);
    const domicilioClienteSave=await this.domicilioClienteRepository.save(newDomicilioCliente);

    if(!domicilioClienteSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'DOMICILIOS CLIENTES',idAccionB:1,idRegistroB:domicilioClienteSave.idDomicilioCliente}
    return this.registerBitacora(bitacora);
  }

  findAll(id: number) {
    return this.domicilioClienteRepository.query(`SELECT *,nomPais,nomEstado FROM domicilio_cliente INNER JOIN paises ON domicilio_cliente.idPaisDC=paises.idPais INNER JOIN estados ON domicilio_cliente.idEstadoDC=estados.idEstado WHERE idClienteDC=${id} ORDER BY defaultDC DESC`);
  }

 /*  async findOne(id: number) {
    const domicilioClienteFound=await this.domicilioClienteRepository.findOneBy({idDomicilioCliente:id});

    if(!domicilioClienteFound){
      throw new HttpException('El domicilio cliente no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    return domicilioClienteFound;
  } */

  async update(id: number, domicilioCliente: UpdateDomicilioClienteDto,idUsuarioReq:number) {
     
    const domicilioClienteFound=await this.domicilioClienteRepository.findOneBy({idDomicilioCliente:id});

    if(!domicilioClienteFound){
      throw new HttpException('El domicilio cliente no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    if(domicilioCliente.defaultDC===true){
      this.domicilioClienteRepository.update(
        { 
          defaultDC:true,
          idDomicilioCliente:Not(id)
         }, // Criterio: donde el ID esté en la lista userIds
        { defaultDC: false} // Valores a actualizar
      );
    }

    const domicilioClienteUpdate=Object.assign(domicilioClienteFound,domicilioCliente);
    const domicilioClienteSave= await this.domicilioClienteRepository.save(domicilioClienteUpdate);

    if(!domicilioClienteSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'DOMICILIOS CLIENTES',idAccionB:2,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  async remove(id: number,idUsuarioReq:number) {
    const domicilioClienteFound=await this.domicilioClienteRepository.findOneBy({idDomicilioCliente:id});

    if(!domicilioClienteFound){
      throw new HttpException('El domicilio cliente no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    if(domicilioClienteFound.defaultDC===true){
      throw new HttpException('Para eliminar este domicilio, primero haga otro predeterminado', HttpStatus.CONFLICT);//codigo 403
    }

    const domicilioClienteSave= await this.domicilioClienteRepository.query(`DELETE FROM domicilio_cliente WHERE idDomicilioCliente=${id}`);

    if(!domicilioClienteSave){
      throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'DOMICILIOS CLIENTES',idAccionB:5,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  //REGISTRAR EN BITACORA
  registerBitacora(bitacora:RegisterBitacoraDomicilioClienteDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    return this.bitacoraRepository.save(newBitacora);
  }
}
