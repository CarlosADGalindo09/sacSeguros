import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateBitacoraDto } from './dto/create-bitacora.dto';
import { UpdateBitacoraDto } from './dto/update-bitacora.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Bitacora } from './entities/bitacora.entity';
import { Repository } from 'typeorm';

@Injectable()
export class BitacoraService {

  constructor(@InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

  async registerBitacora(bitacora:CreateBitacoraDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    const bitacoraSave = await this.bitacoraRepository.save(newBitacora);

    if(!bitacoraSave){
      throw new HttpException('Error al registrar en la bitacora', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    return bitacoraSave;
  }

  findAll() {
    return this.bitacoraRepository.query(`SELECT idBitacora,nomUsuario,nomTablaB,nomConceptoBitacora,fechaB,horaB FROM bitacora INNER JOIN usuarios ON bitacora.idUsuarioB=usuarios.idUsuario INNER JOIN conceptos_bitacora ON bitacora.idAccionB=conceptos_bitacora.idConceptoBitacora ORDER BY idBitacora DESC`);
  }
  
}
