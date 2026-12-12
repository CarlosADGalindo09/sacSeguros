import { Injectable, UnauthorizedException } from '@nestjs/common';
import { LoginAuthDto } from './dto/login-auth.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { getSaltRounds, Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { Repository } from 'typeorm';
import { compare, hashSync } from 'bcrypt';
import { randomBytes } from 'crypto';
import { JwtService } from '@nestjs/jwt';
import { TipoCambioService } from 'src/utils/tipo-cambio.service';
import { PerfilesService } from 'src/perfiles/perfiles.service';
import { BitacoraService } from 'src/bitacora/bitacora.service';
import { CONCEPTOS, RESULTADO_ERROR } from 'src/bitacora/registro-bitacora';
import { payloadSesion } from './huella-sesion';

const TABLA_SESION = 'SESION';

//SEG-22: SI EL CORREO NO EXISTE SE COMPARA CONTRA ESTE HASH (MISMO COSTO QUE LOS REALES) PARA QUE LA RESPUESTA TARDE LO MISMO
//Y NO SE PUEDA SABER, MIDIENDO EL TIEMPO, QUE CORREOS ESTAN REGISTRADOS. SE CALCULA UNA VEZ, LA PRIMERA VEZ QUE SE USA
let hashFicticio: string | null = null;
const getHashFicticio = () =>
  (hashFicticio ??= hashSync(randomBytes(16).toString('hex'), getSaltRounds()));

export interface UsuarioSesion {
  idUsuario: number;
  nomUsuario: string;
  correoU: string;
  idPerfilU: number;
  nomPerfil: string;
  permisos: string[];
  primeraVezU: number;
  tipoCambio: number | null;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuarios) private usuarioRepository: Repository<Usuarios>,
    private jwtService: JwtService,
    private readonly tipoCambioService: TipoCambioService,
    private readonly perfilesService: PerfilesService,
    private readonly bitacoraService: BitacoraService,
  ) {}

  async login(usuario: LoginAuthDto) {
    const usuarioFound = await this.usuarioRepository.findOne({
      where: {
        correoU: usuario.correoU,
        idEstatusU: 1,
      },
    });

    //MISMO MENSAJE PARA CORREO Y CONTRASEÑA PARA NO REVELAR QUE CORREOS EXISTEN
    //SIN USUARIO SE HACE LA MISMA COMPARACION CONTRA UN HASH FICTICIO (SEG-22) Y SE TOMA COMO INVALIDA
    const passwordCorrecta = await compare(
      usuario.passwordU,
      usuarioFound?.passwordU ?? getHashFicticio(),
    );
    const passwordValid = !!usuarioFound && passwordCorrecta;

    if (!usuarioFound || !passwordValid) {
      await this.registrarIntentoFallido(
        usuario.correoU,
        usuarioFound,
        passwordValid,
      );
      throw new UnauthorizedException('Correo o contraseña incorrectos'); //codigo 401
    }

    const token = this.firmarToken(usuarioFound);

    await this.bitacoraService.registrarEvento({
      idUsuario: usuarioFound.idUsuario,
      nomTabla: TABLA_SESION,
      concepto: CONCEPTOS.INICIO_SESION,
      idRegistro: usuarioFound.idUsuario,
      descripcion: `INICIO SESION: ${usuarioFound.nomUsuario} (${usuarioFound.correoU})`,
      detalle: { correo: usuarioFound.correoU },
    });

    return {
      usuario: await this.toUsuarioSesion(usuarioFound),
      token,
    };
  }

  async getMe(idUsuario: number) {
    const usuario = await this.usuarioRepository.findOne({
      where: {
        idUsuario: idUsuario,
        idEstatusU: 1,
      },
    });

    if (!usuario) {
      throw new UnauthorizedException('Usuario no encontrado');
    }

    return this.toUsuarioSesion(usuario);
  }

  //EL MOTIVO SOLO QUEDA EN LA BITACORA; AL USUARIO SIEMPRE SE LE RESPONDE EL MISMO MENSAJE
  private async registrarIntentoFallido(
    correo: string,
    usuarioActivo: Usuarios | null,
    passwordValid: boolean,
  ) {
    const usuario =
      usuarioActivo ??
      (await this.usuarioRepository.findOne({ where: { correoU: correo } }));
    const motivo = !usuario
      ? 'CORREO NO REGISTRADO'
      : !usuarioActivo
        ? 'USUARIO DESACTIVADO'
        : !passwordValid
          ? 'CONTRASEÑA INCORRECTA'
          : 'DESCONOCIDO';

    await this.bitacoraService.registrarEvento({
      idUsuario: usuario?.idUsuario ?? 0,
      nomTabla: TABLA_SESION,
      concepto: CONCEPTOS.INTENTO_FALLIDO,
      idRegistro: usuario?.idUsuario ?? 0,
      descripcion: `INTENTO FALLIDO DE INICIO DE SESION CON EL CORREO ${correo}: ${motivo}`,
      resultado: RESULTADO_ERROR,
      detalle: { correo, motivo },
    });
  }

  //SE REGISTRA AUNQUE EL TOKEN YA HAYA EXPIRADO; UN TOKEN CON FIRMA INVALIDA SE IGNORA
  async registrarCierreSesion(token: string | undefined) {
    if (!token) return;

    let payload: { id?: number; nombre?: string };
    try {
      payload = this.jwtService.verify(token, { ignoreExpiration: true });
    } catch {
      return;
    }

    if (!payload?.id) return;

    await this.bitacoraService.registrarEvento({
      idUsuario: payload.id,
      nomTabla: TABLA_SESION,
      concepto: CONCEPTOS.CIERRE_SESION,
      idRegistro: payload.id,
      descripcion: `CERRO SESION: ${payload.nombre ?? ''}`.trim(),
    });
  }

  private firmarToken(usuario: Usuarios) {
    //SEG-14: EL TOKEN LLEVA LA HUELLA DE LA CONTRASEÑA; SI CAMBIA, EL TOKEN DEJA DE SERVIR
    return this.jwtService.sign(payloadSesion(usuario));
  }

  //DATOS DEL USUARIO QUE SE MANDAN AL FRONTEND (NUNCA SE MANDA LA CONTRASEÑA)
  private async toUsuarioSesion(usuario: Usuarios): Promise<UsuarioSesion> {
    //SE CONSULTAN EN PARALELO; EL TIPO DE CAMBIO NUNCA BLOQUEA LA SESION SI SAFELINK FALLA
    const [perfil, tipoCambio] = await Promise.all([
      this.perfilesService.getPerfilSesion(usuario.idPerfilU),
      this.tipoCambioService.getTipoCambio(),
    ]);

    return {
      idUsuario: usuario.idUsuario,
      nomUsuario: usuario.nomUsuario,
      correoU: usuario.correoU,
      idPerfilU: usuario.idPerfilU,
      nomPerfil: perfil.nomPerfil,
      permisos: perfil.permisos,
      primeraVezU: usuario.primeraVezU,
      tipoCambio,
    };
  }
}
