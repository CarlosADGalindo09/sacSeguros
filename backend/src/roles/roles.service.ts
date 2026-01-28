import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateRolesDto } from './dto/create-roles.dto';
import { UpdateRolesDto } from './dto/update-roles.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Roles } from './entities/roles.entity';
import { Repository } from 'typeorm';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { RegisterBitacoraRolesDto } from './dto/register-bitacora-roles.dto';

@Injectable()
export class RolesService {

  constructor(@InjectRepository(Roles) private rolRepository:Repository<Roles>,
  @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

  async create(rol: CreateRolesDto,idUsuarioReq) {
    const newRol= this.rolRepository.create(rol);
    const rolSave=await this.rolRepository.save(newRol);

    if(!rolSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'ROLES',idAccionB:1,idRegistroB:rolSave.idRol}
    return this.registerBitacora(bitacora);
  }

  findAll() {
    return this.rolRepository.query(`SELECT idRol,nomRol,idEstatusRol FROM roles WHERE idEstatusRol=1`);
  }

  async findOne(id: number) {
    const rolFound=await this.rolRepository.findOne({
      where:{
        idRol:id,
        idEstatusRol:1
      }
    });

    if(!rolFound){
      throw new HttpException('El rol no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    return rolFound;
  }

  async update(id: number, rol: UpdateRolesDto,idUsuarioReq) {
    const rolFound=await this.rolRepository.findOne({
      where:{
        idRol:id,
        idEstatusRol:1
      }
    });

    if(!rolFound){
      throw new HttpException('El rol no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const rolUpdate=Object.assign(rolFound,rol);
    const rolSave=await this.rolRepository.save(rolUpdate);

    if(!rolSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'ROLES',idAccionB:2,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  async remove(id: number,idUsuarioReq) {
    const rolFound=await this.rolRepository.findOne({
      where:{
        idRol:id,
        idEstatusRol:1
      }
    });

    if(!rolFound){
      throw new HttpException('El rol no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const rolSave=await this.rolRepository.query(`UPDATE roles SET idEstatusRol=0 WHERE idRol=${id}`);

    if(!rolSave){
      throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'ROLES',idAccionB:5,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  //REGISTRAR EN BITACORA
  registerBitacora(bitacora:RegisterBitacoraRolesDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    return this.bitacoraRepository.save(newBitacora);
  }
}
