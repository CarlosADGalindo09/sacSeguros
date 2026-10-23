import { HttpException, HttpStatus, Injectable, UnauthorizedException } from '@nestjs/common';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { Repository } from 'typeorm';
import { compare } from 'bcrypt'
import { JwtService } from '@nestjs/jwt';
import { TipoCambioService } from 'src/utils/tipo-cambio.service';
import { PerfilesService } from 'src/perfiles/perfiles.service';
import { BitacoraService } from 'src/bitacora/bitacora.service';
import { CONCEPTOS, RESULTADO_ERROR } from 'src/bitacora/registro-bitacora';

const TABLA_SESION = 'SESION';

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
    @InjectRepository(Usuarios) private usuarioRepository:Repository<Usuarios>,
    private jwtService:JwtService,
    private readonly tipoCambioService: TipoCambioService,
    private readonly perfilesService: PerfilesService,
    private readonly bitacoraService: BitacoraService,
  ){}

  async register(usuario: RegisterAuthDto) {
    const emailExist= await this.usuarioRepository.findOne({
      where:{
        correoU:usuario.correoU,
        idEstatusU:1
      }
    });

    if(emailExist){
      throw new HttpException('El correo ya existe', HttpStatus.CONFLICT);//codigo 409
    }

    const newUsuario= this.usuarioRepository.create(usuario);
    const usuarioSave= await this.usuarioRepository.save(newUsuario);

    const token=this.firmarToken(usuarioSave);
    const { passwordU, ...usuarioNew } = usuarioSave;
    const data={
      usuario:usuarioNew,
      token:'Bearer '+token
    }

    return data;
  }

  async login(usuario: LoginAuthDto) {

    const usuarioFound= await this.usuarioRepository.findOne({
      where:{
        correoU:usuario.correoU,
        idEstatusU:1
      }
    });

    //MISMO MENSAJE PARA CORREO Y CONTRASEÑA PARA NO REVELAR QUE CORREOS EXISTEN
    const passwordValid = usuarioFound ? await compare(usuario.passwordU,usuarioFound.passwordU) : false;

    if(!usuarioFound || !passwordValid){
      await this.registrarIntentoFallido(usuario.correoU, usuarioFound, passwordValid);
      throw new UnauthorizedException('Correo o contraseña incorrectos');//codigo 401
    }

    const token=this.firmarToken(usuarioFound);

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
  private async registrarIntentoFallido(correo: string, usuarioActivo: Usuarios | null, passwordValid: boolean) {
    const usuario = usuarioActivo ?? await this.usuarioRepository.findOne({ where: { correoU: correo } });
    const motivo = !usuario ? 'CORREO NO REGISTRADO' : !usuarioActivo ? 'USUARIO DESACTIVADO' : !passwordValid ? 'CONTRASEÑA INCORRECTA' : 'DESCONOCIDO';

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
    return this.jwtService.sign({
      id:usuario.idUsuario,
      nombre:usuario.nomUsuario,
      rol:usuario.idPerfilU,
    });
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
