import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateCuotasProveedorDto } from './dto/create-cuotas-proveedor.dto';
import { UpdateCuotasProveedorDto } from './dto/update-cuotas-proveedor.dto';
import { CuotasProveedor } from './entities/cuotas-proveedor.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { RegisterBitacoraCuotasProveedorDto } from './dto/register-bitacora-cuotas-proveedor';

@Injectable()
export class CuotasProveedorService {

  constructor(@InjectRepository(CuotasProveedor) private cuotasProveedorRepository:Repository<CuotasProveedor>,  
        @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

  async create(cuotasProveedor: CreateCuotasProveedorDto,idUsuarioReq:number) {
    const newCuotasProveedor= this.cuotasProveedorRepository.create(cuotasProveedor);
    const cuotasProveedorSave=await this.cuotasProveedorRepository.save(newCuotasProveedor);

    if(!cuotasProveedorSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'CUOTAS PROVEEDOR',idAccionB:1,idRegistroB:cuotasProveedorSave.idCuotaProveedor}
    return this.registerBitacora(bitacora);
  }

  findAll() {
    return this.cuotasProveedorRepository.find({});
  }

  findOne(id: number) {
    return `This action returns a #${id} cuotasProveedor`;
  }

  async update(id: number, cuotaProveedor: UpdateCuotasProveedorDto,idUsuarioReq:number) {
    const cuotaProveedorFound=await this.cuotasProveedorRepository.findOne({
      where:{
        idCuotaProveedor:id
      }
    });

    if(!cuotaProveedorFound){
      throw new HttpException('La cuota no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const cuotaProveedorUpdate=Object.assign(cuotaProveedorFound,cuotaProveedor);

    const cuotaProveedorSave=await this.cuotasProveedorRepository.save(cuotaProveedorUpdate);

    if(!cuotaProveedorSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'CUOTAS PROVEEDORES',idAccionB:2,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  /* async remove(id: number,idUsuarioReq:number) {
    const cuotaProveedorFound=await this.cuotasProveedorRepository.findOne({
      where:{
        idCuotaProveedor:id
      }
    });

    if(!cuotaProveedorFound){
      throw new HttpException('La cuota proveedor no existe', HttpStatus.NOT_FOUND);//codigo 404
    }
  } */
    
  //REGISTRAR EN BITACORA
  registerBitacora(bitacora:RegisterBitacoraCuotasProveedorDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    return this.bitacoraRepository.save(newBitacora);
  }
}
