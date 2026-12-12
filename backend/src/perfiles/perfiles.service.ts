import {
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { CreatePerfilesDto } from './dto/create-perfiles.dto';
import { UpdatePerfilesDto } from './dto/update-perfiles.dto';
import { Perfiles } from './entities/perfiles.entity';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { BitacoraService } from 'src/bitacora/bitacora.service';
import {
  CLAVES_MODULOS,
  MODULOS_SISTEMA,
  PERFILES_SISTEMA,
  PERFIL_ADMINISTRADOR,
  PERFIL_SUPER_ADMINISTRADOR_LEGACY,
} from './permisos.constants';

@Injectable()
export class PerfilesService implements OnModuleInit {
  private readonly logger = new Logger(PerfilesService.name);

  constructor(
    @InjectRepository(Perfiles)
    private perfilesRepository: Repository<Perfiles>,
    @InjectRepository(Usuarios)
    private usuariosRepository: Repository<Usuarios>,
    readonly bitacoraService: BitacoraService,
  ) {}

  //AL INICIAR EL SERVIDOR NOS ASEGURAMOS DE QUE EXISTAN LOS PERFILES BASE (1, 2 Y 3)
  async onModuleInit() {
    try {
      await this.sembrarPerfilesSistema();
    } catch (error) {
      //NO SE DETIENE EL SERVIDOR, PERO QUEDA REGISTRADO PARA REVISARLO
      this.logger.error(
        `No fue posible sembrar los perfiles del sistema: ${(error as Error).message}`,
        (error as Error).stack,
      );
    }
  }

  private async sembrarPerfilesSistema() {
    for (const perfilBase of PERFILES_SISTEMA) {
      const perfilFound = await this.perfilesRepository.findOneBy({
        idPerfil: perfilBase.idPerfil,
      });

      if (!perfilFound) {
        await this.perfilesRepository.save(
          this.perfilesRepository.create({
            ...perfilBase,
            esSistemaPerfil: true,
            idEstatusPerfil: 1,
          }),
        );
        this.logger.log(`Perfil del sistema creado: ${perfilBase.nomPerfil}`);
        continue;
      }

      //SOLO SE LLENAN LOS PERMISOS LA PRIMERA VEZ PARA NO PISAR LO QUE CONFIGURE EL ADMINISTRADOR
      const permisosActuales = perfilFound.permisosPerfil ?? [];
      const permisos =
        perfilBase.idPerfil === PERFIL_ADMINISTRADOR
          ? [...CLAVES_MODULOS] //EL ADMINISTRADOR SIEMPRE TIENE ACCESO TOTAL
          : perfilFound.permisosPerfil
            ? permisosActuales
            : perfilBase.permisosPerfil;

      await this.perfilesRepository.update(
        { idPerfil: perfilBase.idPerfil },
        {
          nomPerfil: perfilBase.nomPerfil,
          descripcionPerfil:
            perfilFound.descripcionPerfil ?? perfilBase.descripcionPerfil,
          permisosPerfil: permisos,
          esSistemaPerfil: true,
          idEstatusPerfil: 1,
        },
      );
    }

    await this.migrarSuperAdministrador();
  }

  //EL PERFIL 4 (SUPER ADMINISTRADOR) SE ELIMINA Y SUS USUARIOS PASAN A ADMINISTRADOR.
  //SOLO SE APLICA SI EL ID 4 NO EXISTE O ES EL SUPER ADMINISTRADOR ORIGINAL, PARA NO AFECTAR
  //A UN PERFIL CREADO DESDE EL MODULO DE ROLES QUE LLEGUE A TENER ESE ID
  private async migrarSuperAdministrador() {
    const perfil4 = await this.perfilesRepository.findOneBy({
      idPerfil: PERFIL_SUPER_ADMINISTRADOR_LEGACY,
    });
    const esLegacy =
      !perfil4 ||
      perfil4.nomPerfil.trim().toUpperCase() === 'SUPER ADMINISTRADOR';

    if (!esLegacy) {
      return;
    }

    const usuariosLegacy = await this.usuariosRepository.update(
      { idPerfilU: PERFIL_SUPER_ADMINISTRADOR_LEGACY },
      { idPerfilU: PERFIL_ADMINISTRADOR },
    );

    if (usuariosLegacy.affected) {
      this.logger.log(
        `${usuariosLegacy.affected} usuario(s) del perfil SUPER ADMINISTRADOR se movieron a ADMINISTRADOR`,
      );
    }

    if (perfil4) {
      await this.perfilesRepository.delete({
        idPerfil: PERFIL_SUPER_ADMINISTRADOR_LEGACY,
      });
      this.logger.log('Perfil SUPER ADMINISTRADOR eliminado');
    }
  }

  getModulos() {
    return MODULOS_SISTEMA;
  }

  findAll() {
    return this.perfilesRepository.find({
      where: { idEstatusPerfil: 1 },
      order: { idPerfil: 'ASC' },
    });
  }

  async findOne(idPerfil: number) {
    const perfilFound = await this.perfilesRepository.findOneBy({
      idPerfil,
      idEstatusPerfil: 1,
    });

    if (!perfilFound) {
      throw new HttpException('El perfil no existe', HttpStatus.NOT_FOUND); //codigo 404
    }

    return perfilFound;
  }

  //PERMISOS DEL PERFIL, SE USA EN EL LOGIN, EN /auth/me Y EN EL GUARD DE PERMISOS
  async getPermisos(idPerfil: number): Promise<string[]> {
    if (idPerfil === PERFIL_ADMINISTRADOR) {
      return [...CLAVES_MODULOS];
    }

    const perfilFound = await this.perfilesRepository.findOneBy({
      idPerfil,
      idEstatusPerfil: 1,
    });
    return perfilFound?.permisosPerfil ?? [];
  }

  //DATOS DEL PERFIL QUE SE MANDAN AL FRONTEND EN LA SESION
  async getPerfilSesion(
    idPerfil: number,
  ): Promise<{ nomPerfil: string; permisos: string[] }> {
    const perfilFound = await this.perfilesRepository.findOneBy({
      idPerfil,
      idEstatusPerfil: 1,
    });

    return {
      nomPerfil: perfilFound?.nomPerfil ?? '',
      permisos:
        idPerfil === PERFIL_ADMINISTRADOR
          ? [...CLAVES_MODULOS]
          : (perfilFound?.permisosPerfil ?? []),
    };
  }

  async create(perfil: CreatePerfilesDto, idUsuarioReq: number) {
    await this.validarNombreUnico(perfil.nomPerfil);

    const perfilSave = await this.perfilesRepository.save(
      this.perfilesRepository.create({
        ...perfil,
        esSistemaPerfil: false,
        idEstatusPerfil: 1,
      }),
    );

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'PERFILES',
      idAccionB: 1,
      idRegistroB: perfilSave.idPerfil,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }

  async update(
    idPerfil: number,
    perfil: UpdatePerfilesDto,
    idUsuarioReq: number,
  ) {
    const perfilFound = await this.findOne(idPerfil);

    if (
      perfilFound.esSistemaPerfil &&
      perfil.nomPerfil &&
      perfil.nomPerfil !== perfilFound.nomPerfil
    ) {
      throw new HttpException(
        'No se puede renombrar un perfil del sistema',
        HttpStatus.FORBIDDEN,
      ); //codigo 403
    }

    if (idPerfil === PERFIL_ADMINISTRADOR && perfil.permisosPerfil) {
      throw new HttpException(
        'El perfil ADMINISTRADOR siempre tiene acceso total, no se pueden modificar sus permisos',
        HttpStatus.FORBIDDEN,
      ); //codigo 403
    }

    if (perfil.nomPerfil) {
      await this.validarNombreUnico(perfil.nomPerfil, idPerfil);
    }

    await this.perfilesRepository.save(Object.assign(perfilFound, perfil));

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'PERFILES',
      idAccionB: 2,
      idRegistroB: idPerfil,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }

  async remove(idPerfil: number, idUsuarioReq: number) {
    const perfilFound = await this.findOne(idPerfil);

    if (perfilFound.esSistemaPerfil) {
      throw new HttpException(
        'No se puede eliminar un perfil del sistema',
        HttpStatus.FORBIDDEN,
      ); //codigo 403
    }

    const usuariosConPerfil = await this.usuariosRepository.count({
      where: { idPerfilU: idPerfil, idEstatusU: 1 },
    });

    if (usuariosConPerfil > 0) {
      throw new HttpException(
        `No se puede eliminar el perfil porque tiene ${usuariosConPerfil} usuario(s) asignado(s)`,
        HttpStatus.CONFLICT,
      ); //codigo 409
    }

    await this.perfilesRepository.update({ idPerfil }, { idEstatusPerfil: 0 });

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'PERFILES',
      idAccionB: 5,
      idRegistroB: idPerfil,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }

  private async validarNombreUnico(
    nomPerfil: string,
    idPerfilExcluir?: number,
  ) {
    const perfilFound = await this.perfilesRepository.findOneBy({
      nomPerfil,
      idEstatusPerfil: 1,
      ...(idPerfilExcluir ? { idPerfil: Not(idPerfilExcluir) } : {}),
    });

    if (perfilFound) {
      throw new HttpException(
        'Ya existe un perfil con ese nombre',
        HttpStatus.CONFLICT,
      ); //codigo 409
    }
  }
}
