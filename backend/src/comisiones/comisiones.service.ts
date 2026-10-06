import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateComisionesDto } from './dto/create-comisiones.dto';
import { UpdateComisionesDto } from './dto/update-comisiones.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comisiones } from './entities/comisiones.entity';
import { RangoComision } from 'src/rango-comision/entities/rango-comision.entity';
import { BitacoraService } from 'src/bitacora/bitacora.service';

@Injectable()
export class ComisionesService {

  constructor(
    @InjectRepository(Comisiones) private comisionesRepository:Repository<Comisiones>,         @InjectRepository(RangoComision) private rangoComisionesRepository:Repository<RangoComision>,
    private readonly bitacoraService: BitacoraService,
  ){}
      
  async create(comision: CreateComisionesDto,idUsuarioReq:number) {
    const newComision= this.comisionesRepository.create(comision);
    const comisionSave=await this.comisionesRepository.save(newComision);

    if(!comisionSave){
      throw new HttpException('Error al registrar la comision', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    await this.rangoComisionesRepository.update(
        { idUsuarioRC: idUsuarioReq }, // Criterio: donde el ID esté en la lista userIds
        { idComisionRC: comisionSave.idComision, idUsuarioRC:0} // Valores a actualizar
    );

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'COMISIONES',idAccionB:1,idRegistroB:comisionSave.idComision}
    return this.bitacoraService.registerBitacora(bitacora);
  }

  findAll() {
    return this.comisionesRepository.query('SELECT *,nomMoneda FROM comisiones LEFT JOIN monedas ON comisiones.idMonedaC=monedas.idMoneda ');
  }

  async update(id: number, comision: UpdateComisionesDto,idUsuarioReq:number) {
    const comisionFound=await this.comisionesRepository.findOneBy({idComision:id});

    if(!comisionFound){
      throw new HttpException('La comision no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const comisionUpdate=Object.assign(comisionFound,comision);
    const comisionSave= await this.comisionesRepository.save(comisionUpdate);

    if(!comisionSave){
      throw new HttpException('Error al actualizar la comision', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'COMISIONES',idAccionB:2,idRegistroB:id}
    return this.bitacoraService.registerBitacora(bitacora);
  }

  async remove(id: number,idUsuarioReq:number) {
    const comisionFound=await this.comisionesRepository.findOneBy({idComision:id});

    if(!comisionFound){
      throw new HttpException('La comision no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const rangoComisionSave= await this.rangoComisionesRepository.query(`DELETE FROM rango_comision WHERE idComisionRC=${id}`);

    if(!rangoComisionSave){
      throw new HttpException('Error al eliminar el rango de la comision', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const comisionSave= await this.comisionesRepository.query(`DELETE FROM comisiones WHERE idComision=${id}`);

    if(!comisionSave){
      throw new HttpException('Error al eliminar la comision', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'COMISIONES',idAccionB:5,idRegistroB:id}
    return this.bitacoraService.registerBitacora(bitacora);
  }
  
}
