import {
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { CreateUsuariosDto } from './dto/create-usuarios.dto';
import { UpdateUsuariosDto } from './dto/update-usuarios.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Usuarios } from './entities/usuarios.entity';
import { Repository } from 'typeorm';
import { BitacoraService } from 'src/bitacora/bitacora.service';
import { compare } from 'bcrypt';
import { CambiarPasswordDto } from './dto/cambiar-password.dto';
import { PERFIL_ADMINISTRADOR } from 'src/perfiles/permisos.constants';
import {
  PREFIJO_PASSWORD_PENDIENTE,
  marcaPasswordPendiente,
} from './password-pendiente';

//USUARIO DE LA SESION (JwtStrategy)
interface UsuarioPeticion {
  userId: number;
  rol: number;
}

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(Usuarios) private usuarioRepository: Repository<Usuarios>,
    readonly bitacoraService: BitacoraService,
  ) {}

  //SOLO UN ADMINISTRADOR PUEDE CREAR, EDITAR, DESACTIVAR O NOMBRAR A OTRO ADMINISTRADOR
  private validarAdministrador(
    sesion: UsuarioPeticion,
    ...perfiles: (number | undefined)[]
  ) {
    if (
      Number(sesion.rol) !== PERFIL_ADMINISTRADOR &&
      perfiles.some((perfil) => Number(perfil) === PERFIL_ADMINISTRADOR)
    ) {
      throw new ForbiddenException(
        'Solo un administrador puede modificar a otro administrador o asignar ese perfil',
      );
    }
  }

  async create(usuario: CreateUsuariosDto, sesion: UsuarioPeticion) {
    this.validarAdministrador(sesion, usuario.idPerfilU);

    const emailExist = await this.usuarioRepository.findOneBy({
      correoU: usuario.correoU,
    });

    if (emailExist) {
      throw new HttpException('El correo ya existe', HttpStatus.CONFLICT); //codigo 404
    }

    //SEG-17: LA CONTRASEÑA LA DEFINE EL PROPIO USUARIO CON EL ENLACE DEL CORREO (LO MANDA EL CONTROLADOR AL TERMINAR EL ALTA)
    const newUsuario = this.usuarioRepository.create({
      ...usuario,
      passwordU: marcaPasswordPendiente(),
    });
    const usuarioSave = await this.usuarioRepository.save(newUsuario);

    if (!usuarioSave) {
      throw new HttpException(
        'Error al registrar el usuario',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const usuarioFound = await this.usuarioRepository.findOneBy({
      idUsuario: usuarioSave.idUsuario,
    });

    if (!usuarioFound) {
      throw new HttpException('El usuario no existe', HttpStatus.NOT_FOUND); //codigo 404
    }

    const bitacora = {
      idUsuarioB: sesion.userId,
      nomTablaB: 'USUARIOS',
      idAccionB: 1,
      idRegistroB: usuarioSave.idUsuario,
    };
    await this.bitacoraService.registerBitacora(bitacora);

    return usuarioFound;
  }

  //SEG-17: USUARIO AL QUE SE LE REENVIARA EL CORREO DE CUENTA NUEVA. A UN ADMINISTRADOR SOLO LO ATIENDE OTRO ADMINISTRADOR
  async obtenerParaReenvio(id: number, sesion: UsuarioPeticion) {
    const usuarioFound = await this.usuarioRepository.findOneBy({
      idUsuario: id,
    });

    if (!usuarioFound) {
      throw new HttpException('El usuario no existe', HttpStatus.NOT_FOUND); //codigo 404
    }

    this.validarAdministrador(sesion, usuarioFound.idPerfilU);
    return usuarioFound;
  }

  findAll() {
    return this.usuarioRepository.query(
      `SELECT idUsuario,nomUsuario,correoU,idPerfilU,nomPerfil,idEmpresaU,idEstatusU,(passwordU LIKE '${PREFIJO_PASSWORD_PENDIENTE}%') AS passwordPendienteU FROM usuarios LEFT JOIN perfiles ON usuarios.idPerfilU=perfiles.idPerfil`,
    );
  }

  /* findAllEmail() {
    return this.usuarioRepository.query(`SELECT correoU FROM usuarios WHERE idPerfilU=1`);
  } */

  async update(
    id: number,
    usuario: UpdateUsuariosDto,
    sesion: UsuarioPeticion,
  ) {
    const usuarioFound = await this.usuarioRepository.findOneBy({
      idUsuario: id,
    });

    if (!usuarioFound) {
      throw new HttpException('El usuario no existe', HttpStatus.NOT_FOUND); //codigo 404
    }

    this.validarAdministrador(
      sesion,
      usuarioFound.idPerfilU,
      usuario.idPerfilU,
    );

    //NADIE CAMBIA SU PROPIO PERFIL
    if (
      usuario.idPerfilU !== undefined &&
      Number(id) === Number(sesion.userId) &&
      Number(usuario.idPerfilU) !== Number(usuarioFound.idPerfilU)
    ) {
      throw new ForbiddenException('No puedes cambiar tu propio perfil');
    }

    const usuarioUpdate = Object.assign(usuarioFound, usuario);
    const usuarioSave = await this.usuarioRepository.save(usuarioUpdate);

    if (!usuarioSave) {
      throw new HttpException(
        'Error al actualizar el usuario',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: sesion.userId,
      nomTablaB: 'USUARIOS',
      idAccionB: 2,
      idRegistroB: id,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }

  //EL USUARIO CAMBIA SU CONTRASEÑA: SE VERIFICA LA ACTUAL ANTES DE GUARDAR LA NUEVA
  async cambiarPassword(
    idUsuario: number,
    { passwordActual, passwordNueva }: CambiarPasswordDto,
  ) {
    const usuarioFound = await this.usuarioRepository.findOneBy({
      idUsuario,
      idEstatusU: 1,
    });

    if (!usuarioFound) {
      throw new HttpException('El usuario no existe', HttpStatus.NOT_FOUND);
    }

    if (!(await compare(passwordActual, usuarioFound.passwordU))) {
      throw new HttpException(
        'La contraseña actual es incorrecta',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (passwordActual === passwordNueva) {
      throw new HttpException(
        'La nueva contraseña debe ser distinta a la actual',
        HttpStatus.BAD_REQUEST,
      );
    }

    //EL HOOK @BeforeUpdate DE LA ENTIDAD SE ENCARGA DEL HASH
    usuarioFound.passwordU = passwordNueva;
    await this.usuarioRepository.save(usuarioFound);

    const bitacora = {
      idUsuarioB: idUsuario,
      nomTablaB: 'USUARIOS',
      idAccionB: 2,
      idRegistroB: idUsuario,
    };
    await this.bitacoraService.registerBitacora(bitacora);

    //SEG-14: CON LA CONTRASEÑA NUEVA LOS TOKENS ANTERIORES DEJAN DE SERVIR; EL CONTROLADOR EMITE UNO NUEVO PARA ESTA SESION
    const actualizado = await this.usuarioRepository.findOneByOrFail({
      idUsuario,
    });

    return {
      message: 'Contraseña actualizada con exito!',
      usuario: actualizado,
    };
  }

  async cambiarPasswordSafelink(
    idUsuario: number,
    contrasenaSafelinkU: string,
  ) {
    const resultado = await this.usuarioRepository.update(
      { idUsuario, idEstatusU: 1 },
      { contrasenaSafelinkU: contrasenaSafelinkU.trim() },
    );

    if (!resultado.affected) {
      throw new HttpException('El usuario no existe', HttpStatus.NOT_FOUND);
    }

    const bitacora = {
      idUsuarioB: idUsuario,
      nomTablaB: 'USUARIOS',
      idAccionB: 2,
      idRegistroB: idUsuario,
    };
    await this.bitacoraService.registerBitacora(bitacora);

    return { message: 'Contraseña de Safelink actualizada con exito!' };
  }

  //CONFIRMAR TERMINOS
  async confirmTerminos(id: number, usuario: UpdateUsuariosDto) {
    const usuarioFound = await this.usuarioRepository.findOneBy({
      idUsuario: id,
    });

    if (!usuarioFound) {
      throw new HttpException('El usuario no existe', HttpStatus.NOT_FOUND); //codigo 404
    }

    const usuarioUpdate = Object.assign(usuarioFound, usuario);

    const usuarioSave = await this.usuarioRepository.save(usuarioUpdate);

    if (!usuarioSave) {
      throw new HttpException(
        'Error al actualizar el usuario',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }
    return `confirmado`;
  }

  async remove(id: number, sesion: UsuarioPeticion) {
    const usuarioFound = await this.usuarioRepository.findOneBy({
      idUsuario: id,
    });

    if (!usuarioFound) {
      throw new HttpException('El usuario no existe', HttpStatus.NOT_FOUND); //codigo 404
    }

    this.validarAdministrador(sesion, usuarioFound.idPerfilU);

    let usuarioSave = 0;
    if (usuarioFound.idEstatusU === 1) {
      usuarioSave = await this.usuarioRepository.query(
        `UPDATE usuarios SET idEstatusU=0 WHERE idUsuario=?`,
        [id],
      );

      if (!usuarioSave) {
        throw new HttpException(
          'Error al eliminar el usuario',
          HttpStatus.SERVICE_UNAVAILABLE,
        ); //codigo 503
      }

      const bitacora = {
        idUsuarioB: sesion.userId,
        nomTablaB: 'USUARIOS',
        idAccionB: 3,
        idRegistroB: id,
      };

      return this.bitacoraService.registerBitacora(bitacora);
    } else if (usuarioFound.idEstatusU === 0) {
      usuarioSave = await this.usuarioRepository.query(
        `UPDATE usuarios SET idEstatusU=1 WHERE idUsuario=?`,
        [id],
      );

      if (!usuarioSave) {
        throw new HttpException(
          'Error al eliminar',
          HttpStatus.SERVICE_UNAVAILABLE,
        ); //codigo 503
      }

      const bitacora = {
        idUsuarioB: sesion.userId,
        nomTablaB: 'USUARIOS',
        idAccionB: 4,
        idRegistroB: id,
      };

      return this.bitacoraService.registerBitacora(bitacora);
    }
  }
}
