import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateUsuariosDto } from './dto/create-usuarios.dto';
import { UpdateUsuariosDto } from './dto/update-usuarios.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Usuarios } from './entities/usuarios.entity';
import { Repository } from 'typeorm';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { RegisterBitacoraUsuariosDto } from './dto/register-bitacora-usuarios.dto';

@Injectable()
export class UsuariosService {

  constructor(@InjectRepository(Usuarios) private usuarioRepository:Repository<Usuarios>,
  @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

  async create(usuario: CreateUsuariosDto,idUsuarioReq) {
    const emailExist= await this.usuarioRepository.findOneBy({correoU:usuario.correoU});

    if(emailExist){
      throw new HttpException('El correo ya existe', HttpStatus.CONFLICT);//codigo 404
    }

    const newUsuario= this.usuarioRepository.create(usuario);
    const usuarioSave=await this.usuarioRepository.save(newUsuario);

    if(!usuarioSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'USUARIOS',idAccionB:1,idRegistroB:usuarioSave.idUsuario}
    return this.registerBitacora(bitacora);
  }

  findAll() {
    return this.usuarioRepository.query(`SELECT idUsuario,nomUsuario,correoU,idPerfilU,nomPerfil,idEstatusU FROM usuarios LEFT JOIN perfiles ON usuarios.idPerfilU=perfiles.idPerfil`);
  }

  async findOne(id: number) {
    const usuarioFound=await this.usuarioRepository.findOne({
      where:{
        idUsuario:id
      } 
    });

    return usuarioFound;
  }

  async update(id: number, usuario: UpdateUsuariosDto,idUsuarioReq:number) {
    const usuarioFound=await this.usuarioRepository.findOneBy({idUsuario:id});
        
    if(!usuarioFound){
      throw new HttpException('El usuario no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const usuarioUpdate=Object.assign(usuarioFound,usuario);
    const usuarioSave=await this.usuarioRepository.save(usuarioUpdate);

    if(!usuarioSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'USUARIOS',idAccionB:2,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  //CONFIRMAR TERMINOS
  async confirmTerminos(id: number, usuario: UpdateUsuariosDto) {

    const usuarioFound=await this.usuarioRepository.findOneBy({idUsuario:id});

    if(!usuarioFound){
      throw new HttpException('El usuario no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const usuarioUpdate=Object.assign(usuarioFound,usuario);

    const usuarioSave=await this.usuarioRepository.save(usuarioUpdate);

    if(!usuarioSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }
    return `confirmado`;
  }

  async remove(id: number,idUsuarioReq:number) {
    const usuarioFound=await this.usuarioRepository.findOneBy({idUsuario:id});
        
    if(!usuarioFound){
      throw new HttpException('El usuario no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    let usuarioSave=0;
    if(usuarioFound.idEstatusU===1){
      usuarioSave=await this.usuarioRepository.query(`UPDATE usuarios SET idEstatusU=0 WHERE idUsuario=${id}`);

      if(!usuarioSave){
        throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
      }

      const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'USUARIOS',idAccionB:3,idRegistroB:id}

      return this.registerBitacora(bitacora);

    }else if(usuarioFound.idEstatusU===0){
      usuarioSave=await this.usuarioRepository.query(`UPDATE usuarios SET idEstatusU=1 WHERE idUsuario=${id}`);

      if(!usuarioSave){
        throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
      }

      const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'USUARIOS',idAccionB:4,idRegistroB:id}

      return this.registerBitacora(bitacora);
    }
    
  }

  //REGISTRAR EN BITACORA
    registerBitacora(bitacora:RegisterBitacoraUsuariosDto){
      const newBitacora= this.bitacoraRepository.create(bitacora);
      return this.bitacoraRepository.save(newBitacora);
    }
}
