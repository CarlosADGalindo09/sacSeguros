import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateVehiculosDto } from './dto/create-vehiculos.dto';
import { UpdateVehiculosDto } from './dto/update-vehiculos.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Vehiculos } from './entities/vehiculos.entity';
import { Repository } from 'typeorm';
import { RegisterBitacoraVehiculosDto } from './dto/register-bitacora-vehiculos.dto';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';

@Injectable()
export class VehiculosService {

  constructor(@InjectRepository(Vehiculos) private vehiculoRepository:Repository<Vehiculos>,
  @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

  async create(vehiculo: CreateVehiculosDto,idUsuarioReq) {
    const newVehiculo= this.vehiculoRepository.create(vehiculo);
    const vehiculoSave=await this.vehiculoRepository.save(newVehiculo);

    if(!vehiculoSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'VEHICULOS',idAccionB:1,idRegistroB:vehiculoSave.idVehiculo}

    return this.registerBitacora(bitacora);
  }

  findAll() {
    return this.vehiculoRepository.query(`SELECT * FROM vehiculos WHERE idEstatusV=1`);
  }

  async findOne(id: number) {
    const vehiculoFound=await this.vehiculoRepository.findOne({
      where:{
        idVehiculo:id,
        idEstatusV:1
      }
    });
    
    if(!vehiculoFound){
      throw new HttpException('El vehiculo no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    return vehiculoFound;
  }

  async update(id: number, vehiculo: UpdateVehiculosDto,idUsuarioReq) {
    const vehiculoFound=await this.vehiculoRepository.findOne({
      where:{
        idVehiculo:id,
        idEstatusV:1
      }
    });

    if(!vehiculoFound){
      throw new HttpException('El vehiculo no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const vehiculoUpdate=Object.assign(vehiculoFound,vehiculo);
    const vehiculoSave=await this.vehiculoRepository.save(vehiculoUpdate);

    if(!vehiculoSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'VEHICULOS',idAccionB:2,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  async remove(id: number,idUsuarioReq) {
    const vehiculoFound=await this.vehiculoRepository.findOne({
      where:{
        idVehiculo:id,
        idEstatusV:1
      }
    });

    if(!vehiculoFound){
      throw new HttpException('El vehiculo no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const vehiculoSave=await this.vehiculoRepository.query(`UPDATE vehiculos SET idEstatusV=0 WHERE idVehiculo=${id}`);

    if(!vehiculoSave){
      throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'VEHICULOS',idAccionB:5,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  //REGISTRAR EN BITACORA
  registerBitacora(bitacora:RegisterBitacoraVehiculosDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    return this.bitacoraRepository.save(newBitacora);
  }
}
