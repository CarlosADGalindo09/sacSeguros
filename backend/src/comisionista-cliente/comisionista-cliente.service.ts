import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateComisionistaClienteDto } from './dto/create-comisionista-cliente.dto';
import { UpdateComisionistaClienteDto } from './dto/update-comisionista-cliente.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ComisionistaCliente } from './entities/comisionista-cliente.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { RegisterBitacoraDomicilioClienteDto } from 'src/domicilio-cliente/dto/register-bitacora-domicilio-cliente.dto';

@Injectable()
export class ComisionistaClienteService {
  
  constructor(@InjectRepository(ComisionistaCliente) private comisionistaClienteRepository: Repository<ComisionistaCliente>, @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}
  
  async create(comisionistaCliente: CreateComisionistaClienteDto,idUsuarioReq:number) {

    const comisionistaClienteFound=await this.comisionistaClienteRepository.findOne({ 
      where:{
        idComisionistaCC:comisionistaCliente.idComisionistaCC,
        idClienteCC:comisionistaCliente.idClienteCC,
      } 
    });

    if(comisionistaClienteFound){
      throw new HttpException('El comisionista ya existe', HttpStatus.CONFLICT);//codigo 403
    }

    const newComisionistaCliente= this.comisionistaClienteRepository.create(comisionistaCliente);
    const comisionistaClienteSave=await this.comisionistaClienteRepository.save(newComisionistaCliente);

    if(!comisionistaClienteSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'COMISIONISTAS CLIENTES',idAccionB:1,idRegistroB:comisionistaClienteSave.idComisionistaCliente}

    return this.registerBitacora(bitacora);
  }

  findAll(idClienteCC:number) {
    return this.comisionistaClienteRepository.query(`SELECT *,nomComisionista,nomComisionC FROM comisionista_cliente LEFT JOIN comisionistas ON comisionista_cliente.idComisionistaCC=comisionistas.idComisionista LEFT JOIN comisiones ON comisionista_cliente.idEsquemaComisionCC=comisiones.idComision WHERE idClienteCC=${idClienteCC}`);
  }

  async remove(id: number,idUsuarioReq:number) {
    const comisionistaClienteFound=await this.comisionistaClienteRepository.findOneBy({idComisionistaCliente:id});

    if(!comisionistaClienteFound){
      throw new HttpException('El comisionista no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const comisionistaClienteSave= await this.comisionistaClienteRepository.query(`DELETE FROM comisionista_cliente WHERE idComisionistaCliente=${id}`);

    if(!comisionistaClienteSave){
      throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'COMISIONISTAS CLIENTES',idAccionB:5,idRegistroB:id}

    return this.registerBitacora(bitacora);
  }
    
  //REGISTRAR EN BITACORA
  registerBitacora(bitacora:RegisterBitacoraDomicilioClienteDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    return this.bitacoraRepository.save(newBitacora);
  }
}
