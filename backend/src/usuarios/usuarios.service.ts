import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateUsuariosDto } from './dto/create-usuarios.dto';
import { UpdateUsuariosDto } from './dto/update-usuarios.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Usuarios } from './entities/usuarios.entity';
import { Repository } from 'typeorm';
import { MailService } from './utils/mail.service';
import { BitacoraService } from 'src/bitacora/bitacora.service';
import { compare } from 'bcrypt';
import { CambiarPasswordDto } from './dto/cambiar-password.dto';

@Injectable()
export class UsuariosService {

  constructor(
    @InjectRepository(Usuarios) private usuarioRepository:Repository<Usuarios>,
    readonly bitacoraService: BitacoraService,
    private readonly mailService: MailService,
  ){}

  async create(usuario: CreateUsuariosDto,idUsuarioReq) {
    const emailExist= await this.usuarioRepository.findOneBy({correoU:usuario.correoU});

    if(emailExist){
      throw new HttpException('El correo ya existe', HttpStatus.CONFLICT);//codigo 404
    }

    const newPassword = usuario.passwordU

    const newUsuario= this.usuarioRepository.create(usuario);
    const usuarioSave=await this.usuarioRepository.save(newUsuario);

    if(!usuarioSave){
      throw new HttpException('Error al registrar el usuario', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const usuarioFound=await this.usuarioRepository.findOneBy({idUsuario:usuarioSave.idUsuario});
        
    if(!usuarioFound){
      throw new HttpException('El usuario no existe', HttpStatus.NOT_FOUND);//codigo 404
    } 

    // Enviar correo
    await this.mailService.sendCuentaCliente(
      usuarioFound.correoU,
      newPassword,
    ); 

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'USUARIOS',idAccionB:1,idRegistroB:usuarioSave.idUsuario}
    return this.bitacoraService.registerBitacora(bitacora);
  }

  findAll() {
    return this.usuarioRepository.query(`SELECT idUsuario,nomUsuario,correoU,idPerfilU,nomPerfil,idEmpresaU,idEstatusU FROM usuarios LEFT JOIN perfiles ON usuarios.idPerfilU=perfiles.idPerfil`);
  }

  /* findAllEmail() {
    return this.usuarioRepository.query(`SELECT correoU FROM usuarios WHERE idPerfilU=1`);
  } */

  async update(id: number, usuario: UpdateUsuariosDto,idUsuarioReq:number) {
    const usuarioFound=await this.usuarioRepository.findOneBy({idUsuario:id});
        
    if(!usuarioFound){
      throw new HttpException('El usuario no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const usuarioUpdate=Object.assign(usuarioFound,usuario);
    const usuarioSave=await this.usuarioRepository.save(usuarioUpdate);

    if(!usuarioSave){
      throw new HttpException('Error al actualizar el usuario', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'USUARIOS',idAccionB:2,idRegistroB:id}
    return this.bitacoraService.registerBitacora(bitacora);
  }

  //EL USUARIO CAMBIA SU CONTRASEÑA: SE VERIFICA LA ACTUAL ANTES DE GUARDAR LA NUEVA
  async cambiarPassword(idUsuario: number, { passwordActual, passwordNueva }: CambiarPasswordDto) {
    const usuarioFound = await this.usuarioRepository.findOneBy({ idUsuario, idEstatusU: 1 });

    if (!usuarioFound) {
      throw new HttpException('El usuario no existe', HttpStatus.NOT_FOUND);
    }

    if (!(await compare(passwordActual, usuarioFound.passwordU))) {
      throw new HttpException('La contraseña actual es incorrecta', HttpStatus.BAD_REQUEST);
    }

    if (passwordActual === passwordNueva) {
      throw new HttpException('La nueva contraseña debe ser distinta a la actual', HttpStatus.BAD_REQUEST);
    }

    //EL HOOK @BeforeUpdate DE LA ENTIDAD SE ENCARGA DEL HASH
    usuarioFound.passwordU = passwordNueva;
    await this.usuarioRepository.save(usuarioFound);

    const bitacora = { idUsuarioB: idUsuario, nomTablaB: 'USUARIOS', idAccionB: 2, idRegistroB: idUsuario }
    await this.bitacoraService.registerBitacora(bitacora);

    return { message: 'Contraseña actualizada con exito!' };
  }

  async cambiarPasswordSafelink(idUsuario: number, contrasenaSafelinkU: string) {
    const resultado = await this.usuarioRepository.update({ idUsuario, idEstatusU: 1 }, { contrasenaSafelinkU: contrasenaSafelinkU.trim() });

    if (!resultado.affected) {
      throw new HttpException('El usuario no existe', HttpStatus.NOT_FOUND);
    }

    const bitacora = { idUsuarioB: idUsuario, nomTablaB: 'USUARIOS', idAccionB: 2, idRegistroB: idUsuario }
    await this.bitacoraService.registerBitacora(bitacora);

    return { message: 'Contraseña de Safelink actualizada con exito!' };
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
      throw new HttpException('Error al actualizar el usuario', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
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
        throw new HttpException('Error al eliminar el usuario', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
      }

      const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'USUARIOS',idAccionB:3,idRegistroB:id}

      return this.bitacoraService.registerBitacora(bitacora);

    }else if(usuarioFound.idEstatusU===0){
      usuarioSave=await this.usuarioRepository.query(`UPDATE usuarios SET idEstatusU=1 WHERE idUsuario=${id}`);

      if(!usuarioSave){
        throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
      }

      const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'USUARIOS',idAccionB:4,idRegistroB:id}

      return this.bitacoraService.registerBitacora(bitacora);
    }
    
  }

}
