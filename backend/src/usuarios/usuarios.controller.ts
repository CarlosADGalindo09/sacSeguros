import {
  limitadorIntentos,
  llaveIp,
  REGLAS,
} from 'src/utils/limitador-intentos';
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  HttpStatus,
  UseGuards,
  Req,
  Res,
  HttpCode,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Response } from 'express';
import { jwtConstants, opcionesFirmaSesion } from 'src/auth/jwt.constants';
import { payloadSesion } from 'src/auth/huella-sesion';
import {
  DURACION_SESION_MS,
  NOMBRE_COOKIE,
  opcionesCookie,
} from 'src/auth/cookie-sesion';
import { UsuariosService } from './usuarios.service';
import { CreateUsuariosDto } from './dto/create-usuarios.dto';
import { UpdateUsuariosDto } from './dto/update-usuarios.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { SoloPersonalGuard } from 'src/auth/solo-personal.guard';
import { PermisoGuard, RequierePermiso } from 'src/perfiles/permiso.guard';
import {
  HORAS_VIGENCIA_CUENTA_NUEVA,
  RecuperarPasswordService,
} from './recuperar-password.service';
import {
  RestablecerPasswordDto,
  SolicitarRecuperacionDto,
  ValidarRecuperacionDto,
} from './dto/recuperar-password.dto';
import {
  CambiarPasswordDto,
  CambiarPasswordSafelinkDto,
} from './dto/cambiar-password.dto';

//CREAR, EDITAR Y DESACTIVAR USUARIOS SOLO CON EL MODULO DE USUARIOS (ANTES CUALQUIER SESION PODIA EDITAR A CUALQUIER USUARIO)
const PERMISO_USUARIOS = '/configuracion/usuarios';

//SEG-10: LAS RUTAS PUBLICAS DE RECUPERACION ADMITEN UN NUMERO LIMITADO DE PETICIONES POR IP
const limitarRecuperacion = (ip: string | undefined) => {
  const llave = llaveIp('recuperacion', ip);
  limitadorIntentos.revisar(llave, REGLAS.recuperacionIp);
  limitadorIntentos.registrar(llave, REGLAS.recuperacionIp);
};

@Controller('usuarios')
export class UsuariosController {
  private readonly logger = new Logger(UsuariosController.name);

  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly recuperarPasswordService: RecuperarPasswordService,
  ) {}

  @UseGuards(JwtAuthGuard, PermisoGuard)
  @RequierePermiso(PERMISO_USUARIOS)
  @Post()
  async create(@Body() usuario: CreateUsuariosDto, @Req() req) {
    const usuarioNuevo = await this.usuariosService.create(usuario, req.user);

    //SEG-17: SE MANDA EL ENLACE PARA QUE EL USUARIO DEFINA SU CONTRASEÑA. SI EL CORREO FALLA EL ALTA YA QUEDO GUARDADA:
    //SE AVISA Y SE PUEDE REENVIAR DESDE LA LISTA DE USUARIOS
    try {
      await this.recuperarPasswordService.enviarEnlaceCuentaNueva(usuarioNuevo);
    } catch (error) {
      this.logger.warn(
        `No se envio el correo de cuenta nueva al usuario ${usuarioNuevo.idUsuario}: ${(error as Error).message}`,
      );
      return {
        correoEnviado: false,
        message:
          'El usuario se creó, pero no se pudo enviar el correo para definir su contraseña. Reenvíalo desde la lista de usuarios',
      };
    }

    return {
      correoEnviado: true,
      message: `Usuario creado. Se envió un correo a ${usuarioNuevo.correoU} para que defina su contraseña (vence en ${HORAS_VIGENCIA_CUENTA_NUEVA} horas)`,
    };
  }

  //SEG-17: REENVIA EL CORREO PARA DEFINIR LA CONTRASEÑA, SOLO A USUARIOS QUE AUN NO LA DEFINEN
  @UseGuards(JwtAuthGuard, PermisoGuard)
  @RequierePermiso(PERMISO_USUARIOS)
  @HttpCode(HttpStatus.OK)
  @Post(':id/reenviar-acceso')
  async reenviarAcceso(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Req() req,
  ) {
    const usuario = await this.usuariosService.obtenerParaReenvio(id, req.user);
    return this.recuperarPasswordService.reenviarEnlaceCuentaNueva(
      usuario,
      req.user.userId,
    );
  }

  //RECUPERACION DE CONTRASEÑA (SIN SESION): SE MANDA UN ENLACE AL CORREO PARA CAPTURAR UNA NUEVA
  @HttpCode(HttpStatus.OK)
  @Post('forgotPassword')
  forgotPassword(@Body() { correoU }: SolicitarRecuperacionDto, @Req() req) {
    limitarRecuperacion(req.ip);
    return this.recuperarPasswordService.solicitar(correoU);
  }

  @HttpCode(HttpStatus.OK)
  @Post('reset-password/validar') //VERIFICA QUE EL ENLACE SIGA VIGENTE
  validarRecuperacion(@Body() { token }: ValidarRecuperacionDto, @Req() req) {
    limitarRecuperacion(req.ip);
    return this.recuperarPasswordService.validar(token);
  }

  @HttpCode(HttpStatus.OK)
  @Post('reset-password') //GUARDA LA NUEVA CONTRASEÑA
  restablecerPassword(
    @Body() { token, passwordU }: RestablecerPasswordDto,
    @Req() req,
  ) {
    limitarRecuperacion(req.ip);
    return this.recuperarPasswordService.restablecer(token, passwordU);
  }

  @UseGuards(JwtAuthGuard, SoloPersonalGuard)
  @Get()
  findAll() {
    return this.usuariosService.findAll();
  }

  //EL USUARIO DE LA SESION CAMBIA SU CONTRASEÑA (PIDE LA ACTUAL). VA ANTES DE ':id' PARA QUE NO LA TOME COMO ID
  @UseGuards(JwtAuthGuard)
  @Patch('mi-contrasena')
  async cambiarMiPassword(
    @Body() datos: CambiarPasswordDto,
    @Req() req,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { message, usuario } = await this.usuariosService.cambiarPassword(
      req.user.userId,
      datos,
    );

    //SEG-14: EL CAMBIO INVALIDA LOS TOKENS ANTERIORES (OTRAS SESIONES); ESTA SESION RECIBE UNO NUEVO PARA SEGUIR TRABAJANDO
    const token = new JwtService({
      secret: jwtConstants.secret,
      signOptions: opcionesFirmaSesion(),
    }).sign(payloadSesion(usuario));
    res.cookie(NOMBRE_COOKIE, token, {
      ...opcionesCookie(),
      maxAge: DURACION_SESION_MS,
    });

    return { message };
  }

  @UseGuards(JwtAuthGuard)
  @Patch('mi-contrasena-safelink')
  cambiarMiPasswordSafelink(
    @Body() { contrasenaSafelinkU }: CambiarPasswordSafelinkDto,
    @Req() req,
  ) {
    return this.usuariosService.cambiarPasswordSafelink(
      req.user.userId,
      contrasenaSafelinkU,
    );
  }

  @UseGuards(JwtAuthGuard, PermisoGuard)
  @RequierePermiso(PERMISO_USUARIOS)
  @Patch(':id') //EDITAR USUARIO
  update(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Body() usuario: UpdateUsuariosDto,
    @Req() req,
  ) {
    return this.usuariosService.update(id, usuario, req.user);
  }

  //CONFIRMAMOS TERMINOS Y CONDICIONES: SOLO EL PROPIO USUARIO Y SOLO ESE DATO (ANTES ACEPTABA CUALQUIER CAMPO, INCLUSO EL PERFIL)
  @UseGuards(JwtAuthGuard)
  @Patch('confirm/:id')
  confirmTerminos(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Req() req,
  ) {
    if (id !== Number(req.user.userId)) {
      throw new ForbiddenException(
        'Solo puedes confirmar tus propios términos y condiciones',
      );
    }
    return this.usuariosService.confirmTerminos(id, { primeraVezU: 0 });
  }

  @UseGuards(JwtAuthGuard, PermisoGuard)
  @RequierePermiso(PERMISO_USUARIOS)
  @Delete(':id')
  remove(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Req() req,
  ) {
    return this.usuariosService.remove(id, req.user);
  }
}
