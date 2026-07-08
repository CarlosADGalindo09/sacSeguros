import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateProveedoresDto } from './dto/create-proveedores.dto';
import { UpdateProveedoresDto } from './dto/update-proveedores.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { Proveedores } from './entities/proveedores.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { RegisterBitacoraProveedorDto } from './dto/register-bitacora-proveedor.dto';

@Injectable()
export class ProveedoresService {

  constructor(@InjectRepository(Proveedores) private proveedoresRepository:Repository<Proveedores>,
        @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

  async create(proveedor: CreateProveedoresDto,idUsuarioReq:number) {
    const emailExist= await this.proveedoresRepository.findOne({
      where:{
        correoP:proveedor.correoP,
        idEstatusP:1
      }
    });

    if(emailExist){
      throw new HttpException('El correo ya existe', HttpStatus.CONFLICT);//codigo 404
    }

    const newProveedor= this.proveedoresRepository.create(proveedor);
    const proveedorSave=await this.proveedoresRepository.save(newProveedor);

    if(!proveedorSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'PROVEEDORES',idAccionB:1,idRegistroB:proveedorSave.idProveedor}
    return this.registerBitacora(bitacora);
  }

  findAll() {
    return this.proveedoresRepository.query('SELECT *,nomRegimenFiscal,nomFormaPago,nomPais,nomEstado FROM proveedores INNER JOIN regimen_fiscal ON proveedores.idRegimenFiscalP=regimen_fiscal.idRegimenFiscal INNER JOIN forma_pago ON proveedores.idFormaPagoP=forma_pago.idFormaPago INNER JOIN paises ON proveedores.idPaisP=paises.idPais INNER JOIN estados ON proveedores.idEstadoP=estados.idEstado WHERE idEstatusP=1');
  }

  /* async findOne(id: number) {
    const proveedorFound=await this.proveedoresRepository.findOne({
      where:{
        idProveedor:id,
        idEstatusP:1
      }
    });

    if(!proveedorFound){
      throw new HttpException('El proveedor no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    return proveedorFound;
  } */

  async update(id: number, proveedor: UpdateProveedoresDto,idUsuarioReq:number) {
    const emailExist= await this.proveedoresRepository.findOne({
      where:{
        correoP:proveedor.correoP,
        idEstatusP:1,
        idProveedor: Not(id)
      }
    });

    if(emailExist){
      throw new HttpException('El correo ya existe', HttpStatus.CONFLICT);//codigo 404
    }
    
    const proveedorFound=await this.proveedoresRepository.findOne({
      where:{
        idProveedor:id,
        idEstatusP:1
      }
    });

    if(!proveedorFound){
      throw new HttpException('El proveedor no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const proveedorUpdate=Object.assign(proveedorFound,proveedor);
    const proveedorSave= await this.proveedoresRepository.save(proveedorUpdate);

    if(!proveedorSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'PROVEEDORES',idAccionB:2,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  async remove(id: number,idUsuarioReq:number) {
    const proveedorFound=await this.proveedoresRepository.findOne({
      where:{
        idProveedor:id,
        idEstatusP:1
      }
    });

    if(!proveedorFound){
      throw new HttpException('El proveedor no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const proveedorSave= await this.proveedoresRepository.query(`UPDATE proveedores SET idEstatusP=0 WHERE idProveedor=${id}`);

    if(!proveedorSave){
      throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'PROVEEDORES',idAccionB:5,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  //REGISTRAR EN BITACORA
  registerBitacora(bitacora:RegisterBitacoraProveedorDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    return this.bitacoraRepository.save(newBitacora);
  }
}
