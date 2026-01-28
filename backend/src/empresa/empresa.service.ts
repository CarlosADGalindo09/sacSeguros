import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateEmpresaDto } from './dto/create-empresa.dto';
import { UpdateEmpresaDto } from './dto/update-empresa.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Empresa } from './entities/empresa.entity';
import { Repository } from 'typeorm';
import { RegisterBitacoraEmpresaDto } from './dto/register-bitacora-empresa.dto';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';

@Injectable()
export class EmpresaService {

  constructor(@InjectRepository(Empresa) private empresaRepository:Repository<Empresa>,
  @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

  findOne() {
    return this.empresaRepository.findOneBy({idEmpresa:1});
  }

  async update(id: number, empresa: UpdateEmpresaDto,idUsuarioReq) {
    const empresaFound=await this.empresaRepository.findOneBy({idEmpresa:id});
    
    if(!empresaFound){
      throw new HttpException('La forma de traslado no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const empresaUpdate=Object.assign(empresaFound,empresa);
    const empresaSave=await this.empresaRepository.save(empresaUpdate);

    if(!empresaSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'EMPRESA',idAccionB:3,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  //REGISTRAR EN BITACORA
  registerBitacora(bitacora:RegisterBitacoraEmpresaDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    return this.bitacoraRepository.save(newBitacora);
  }

}
