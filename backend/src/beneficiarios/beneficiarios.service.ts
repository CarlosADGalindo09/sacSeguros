import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateBeneficiariosDto } from './dto/create-beneficiarios.dto';
import { UpdateBeneficiariosDto } from './dto/update-beneficiarios.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { Beneficiarios } from './entities/beneficiarios.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { RegisterBitacoraBeneficiarioDto } from './dto/register-bitacora-beneficiario.dto';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';

@Injectable()
export class BeneficiariosService {

  constructor(@InjectRepository(Beneficiarios) private beneficiariosRepository:Repository<Beneficiarios>,
        @InjectRepository(Usuarios) private usuarioRepository:Repository<Usuarios>,
        @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

  async create(beneficiario: CreateBeneficiariosDto,idUsuarioReq:number) {
    const emailExist= await this.beneficiariosRepository.findOne({
      where:{
        correoB:beneficiario.correoB,
        idEstatusB:1
      }
    });

    if(emailExist){
      throw new HttpException('El correo ya existe', HttpStatus.CONFLICT);//codigo 404
    }

    const usuarioFound=await this.usuarioRepository.findOneBy({idUsuario:idUsuarioReq});

    if(usuarioFound?.idPerfilU===3){
      beneficiario.idClienteBaseB=usuarioFound?.idEmpresaU || 0;
    }

    const newBeneficiario= this.beneficiariosRepository.create(beneficiario);
    const beneficiarioSave=await this.beneficiariosRepository.save(newBeneficiario);

    if(!beneficiarioSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'BENEFICIARIOS',idAccionB:1,idRegistroB:beneficiarioSave.idBeneficiario}
    return this.registerBitacora(bitacora);
  }

  findAll() {
    return this.beneficiariosRepository.query('SELECT *,nomClienteBase,nomPais,nomEstado FROM beneficiarios INNER JOIN cliente_base ON beneficiarios.idClienteBaseB=cliente_base.idClienteBase LEFT JOIN paises ON beneficiarios.idPaisB=paises.idPais INNER JOIN estados ON beneficiarios.idEstadoB=estados.idEstado WHERE idEstatusB=1');
  }

  async findAllId(idUsuario: number) {
    const usuarioFound=await this.usuarioRepository.findOneBy({idUsuario:idUsuario});
    
    return this.beneficiariosRepository.query(`SELECT *,nomClienteBase,nomPais,nomEstado FROM beneficiarios INNER JOIN cliente_base ON beneficiarios.idClienteBaseB=cliente_base.idClienteBase LEFT JOIN paises ON beneficiarios.idPaisB=paises.idPais INNER JOIN estados ON beneficiarios.idEstadoB=estados.idEstado WHERE idEstatusB=1 AND idClienteBaseB=${usuarioFound?.idEmpresaU}`);
  } 

  async findAllIdSeguros(idClienteBase: number) {
    return this.beneficiariosRepository.query(`SELECT *,nomClienteBase,nomPais,nomEstado FROM beneficiarios INNER JOIN cliente_base ON beneficiarios.idClienteBaseB=cliente_base.idClienteBase LEFT JOIN paises ON beneficiarios.idPaisB=paises.idPais INNER JOIN estados ON beneficiarios.idEstadoB=estados.idEstado WHERE idEstatusB=1 AND idClienteBaseB=${idClienteBase}`);
  }

  async update(id: number, beneficiario: UpdateBeneficiariosDto,idUsuarioReq:number) {
    const emailExist= await this.beneficiariosRepository.findOne({
      where:{
        correoB:beneficiario.correoB,
        idEstadoB:1,
        idBeneficiario: Not(id)
      }
    });

    if(emailExist){
      throw new HttpException('El correo ya existe', HttpStatus.CONFLICT);//codigo 404
    }

    const usuarioFound=await this.usuarioRepository.findOneBy({idUsuario:idUsuarioReq});

    if(usuarioFound?.idPerfilU===3){
      beneficiario.idClienteBaseB=usuarioFound?.idEmpresaU || 0;
    }
    
    const beneficiarioFound=await this.beneficiariosRepository.findOne({
      where:{
        idBeneficiario:id,
        idEstatusB:1
      }
    });

    if(!beneficiarioFound){
      throw new HttpException('El beneficiario no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const beneficiarioUpdate=Object.assign(beneficiarioFound,beneficiario);
    const beneficiarioSave= await this.beneficiariosRepository.save(beneficiarioUpdate);

    if(!beneficiarioSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'BENEFICIARIOS',idAccionB:2,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  async remove(id: number,idUsuarioReq:number) {
    const beneficiarioFound=await this.beneficiariosRepository.findOne({
      where:{
        idBeneficiario:id,
        idEstatusB:1
      }
    });

    if(!beneficiarioFound){
      throw new HttpException('El beneficiario no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const beneficiarioSave= await this.beneficiariosRepository.query(`UPDATE beneficiarios SET idEstatusB=0 WHERE idBeneficiario=${id}`);

    if(!beneficiarioSave){
      throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'BENEFICIARIOS',idAccionB:5,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  //REGISTRAR EN BITACORA
  registerBitacora(bitacora:RegisterBitacoraBeneficiarioDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    return this.bitacoraRepository.save(newBitacora);
  }
}
