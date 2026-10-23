import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { Usuarios } from './entities/usuarios.entity';
import { MailService } from './utils/mail.service';
import { BitacoraService } from 'src/bitacora/bitacora.service';
import { jwtConstants } from 'src/auth/jwt.constants';
import { CONCEPTOS } from 'src/bitacora/registro-bitacora';

const TIPO_TOKEN = 'recuperar-password';
const MINUTOS_VIGENCIA = 30;
//TIEMPO MINIMO ENTRE DOS CORREOS AL MISMO USUARIO (EVITA QUE SE USE PARA LLENARLE EL BUZON)
const ESPERA_ENTRE_CORREOS_MS = 60 * 1000;

const MENSAJE_SOLICITUD = 'Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.';
const MENSAJE_ENLACE_INVALIDO = 'El enlace no es válido, expiró o ya fue utilizado. Solicita uno nuevo.';

interface PayloadRecuperacion {
  sub: number;
  tipo: string;
}

/**
 * RECUPERACION DE CONTRASEÑA CON ENLACE (ANTES SE GENERABA UNA CONTRASEÑA Y SE MANDABA POR CORREO).
 * EL TOKEN SE FIRMA CON EL SECRETO DEL JWT + EL HASH ACTUAL DE LA CONTRASEÑA: EN CUANTO EL USUARIO
 * CAMBIA SU CONTRASEÑA EL HASH CAMBIA Y EL ENLACE DEJA DE SERVIR (UN SOLO USO, SIN TABLA EXTRA).
 */
@Injectable()
export class RecuperarPasswordService {
  private readonly logger = new Logger(RecuperarPasswordService.name);
  private readonly jwtService = new JwtService();
  private readonly ultimosEnvios = new Map<number, number>();

  constructor(
    @InjectRepository(Usuarios) private usuarioRepository: Repository<Usuarios>,
    private readonly mailService: MailService,
    private readonly bitacoraService: BitacoraService,
  ) {}

  private secretoUsuario(usuario: Usuarios) {
    return `${jwtConstants.secret}:${usuario.passwordU}`;
  }

  //SIEMPRE RESPONDE LO MISMO PARA NO REVELAR QUE CORREOS ESTAN REGISTRADOS
  async solicitar(correoU: string) {
    const usuario = await this.usuarioRepository.findOneBy({ correoU, idEstatusU: 1 });

    if (!usuario) {
      return { message: MENSAJE_SOLICITUD };
    }

    const ahora = Date.now();
    const ultimoEnvio = this.ultimosEnvios.get(usuario.idUsuario) ?? 0;

    if (ahora - ultimoEnvio < ESPERA_ENTRE_CORREOS_MS) {
      return { message: MENSAJE_SOLICITUD };
    }

    const token = await this.jwtService.signAsync(
      { sub: usuario.idUsuario, tipo: TIPO_TOKEN },
      { secret: this.secretoUsuario(usuario), expiresIn: `${MINUTOS_VIGENCIA}m` },
    );

    const hostFrontend = (process.env.HOST_FRONTEND ?? '').replace(/\/+$/, '');
    const enlace = `${hostFrontend}/auth/reset-password?token=${encodeURIComponent(token)}`;

    await this.mailService.sendEnlaceRecuperacion(usuario.correoU, enlace, MINUTOS_VIGENCIA);

    this.ultimosEnvios.set(usuario.idUsuario, ahora);
    this.limpiarEnvios(ahora);

    await this.bitacoraService.registrarEvento({
      idUsuario: usuario.idUsuario,
      nomTabla: 'USUARIOS',
      concepto: CONCEPTOS.SOLICITUD_RECUPERACION,
      idRegistro: usuario.idUsuario,
      descripcion: `SOLICITO RECUPERAR SU CONTRASEÑA: SE ENVIO EL ENLACE A ${usuario.correoU}`,
      detalle: { correo: usuario.correoU },
    });

    return { message: MENSAJE_SOLICITUD };
  }

  //PERMITE AL FRONTEND AVISAR DESDE QUE SE ABRE LA PAGINA SI EL ENLACE YA NO SIRVE
  async validar(token: string) {
    await this.obtenerUsuario(token);
    return { valido: true };
  }

  async restablecer(token: string, passwordU: string) {
    const usuario = await this.obtenerUsuario(token);

    //EL HOOK @BeforeUpdate DE LA ENTIDAD SE ENCARGA DEL HASH
    usuario.passwordU = passwordU;
    await this.usuarioRepository.save(usuario);

    this.ultimosEnvios.delete(usuario.idUsuario);

    await this.bitacoraService.registrarEvento({
      idUsuario: usuario.idUsuario,
      nomTabla: 'USUARIOS',
      concepto: CONCEPTOS.RESTABLECIO_PASSWORD,
      idRegistro: usuario.idUsuario,
      descripcion: `RESTABLECIO SU CONTRASEÑA CON EL ENLACE DEL CORREO: ${usuario.nomUsuario}`,
      //EL CUERPO TRAE EL TOKEN Y LA CONTRASEÑA: NO SE GUARDA
      detalle: { correo: usuario.correoU },
    });

    return { message: 'Tu contraseña se actualizó correctamente. Ya puedes iniciar sesión.' };
  }

  private async obtenerUsuario(token: string): Promise<Usuarios> {
    const payload = this.jwtService.decode<PayloadRecuperacion | null>(token);

    if (!payload || payload.tipo !== TIPO_TOKEN || !Number.isInteger(payload.sub)) {
      throw new HttpException(MENSAJE_ENLACE_INVALIDO, HttpStatus.BAD_REQUEST);
    }

    const usuario = await this.usuarioRepository.findOneBy({ idUsuario: payload.sub, idEstatusU: 1 });

    if (!usuario) {
      throw new HttpException(MENSAJE_ENLACE_INVALIDO, HttpStatus.BAD_REQUEST);
    }

    try {
      await this.jwtService.verifyAsync(token, { secret: this.secretoUsuario(usuario) });
    } catch (error) {
      this.logger.warn(`Enlace de recuperacion rechazado para el usuario ${usuario.idUsuario}: ${(error as Error).message}`);
      throw new HttpException(MENSAJE_ENLACE_INVALIDO, HttpStatus.BAD_REQUEST);
    }

    return usuario;
  }

  private limpiarEnvios(ahora: number) {
    for (const [idUsuario, fecha] of this.ultimosEnvios) {
      if (ahora - fecha >= ESPERA_ENTRE_CORREOS_MS) {
        this.ultimosEnvios.delete(idUsuario);
      }
    }
  }
}
