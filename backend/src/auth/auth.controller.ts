import {
  Controller,
  Get,
  Post,
  Body,
  Res,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginAuthDto } from './dto/login-auth.dto';
import { Request, Response } from 'express';
import { JwtAuthGuard } from './jwt-auth.guard';
import {
  NOMBRE_COOKIE,
  opcionesCookie,
  DURACION_SESION_MS,
} from './cookie-sesion';
import {
  limitadorIntentos,
  llaveCorreo,
  llaveIp,
  REGLAS,
} from 'src/utils/limitador-intentos';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() usuarioLogin: LoginAuthDto,
    @Res({ passthrough: true }) res: Response,
    @Req() req: Request,
  ) {
    //SEG-10: DEMASIADOS FALLOS CON EL MISMO CORREO O DESDE LA MISMA IP RESPONDEN 429 SIN REVISAR LA CONTRASEÑA
    const correo = llaveCorreo(usuarioLogin.correoU);
    const ip = llaveIp('login', req.ip);
    limitadorIntentos.revisar(correo, REGLAS.loginCorreo);
    limitadorIntentos.revisar(ip, REGLAS.loginIp);

    let resultado: Awaited<ReturnType<AuthService['login']>>;
    try {
      resultado = await this.authService.login(usuarioLogin);
    } catch (error) {
      limitadorIntentos.registrar(correo, REGLAS.loginCorreo);
      limitadorIntentos.registrar(ip, REGLAS.loginIp);
      throw error;
    }

    //UN INICIO CORRECTO REINICIA LOS FALLOS DE ESE CORREO
    limitadorIntentos.limpiar(correo);
    const { token, usuario } = resultado;

    res.cookie(NOMBRE_COOKIE, token, {
      ...opcionesCookie(),
      maxAge: DURACION_SESION_MS, //24 HORAS
    });
    return usuario;
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMe(@Req() req) {
    const { userId } = req.user;
    return this.authService.getMe(userId);
  }

  //SIN GUARD: SI EL TOKEN YA EXPIRO TAMBIEN SE DEBE PODER BORRAR LA COOKIE (ANTES REGRESABA 401 Y LA COOKIE SE QUEDABA)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.authService.registrarCierreSesion(req.cookies?.[NOMBRE_COOKIE]);
    res.clearCookie(NOMBRE_COOKIE, opcionesCookie());
    return { message: 'sesion_cerrada' };
  }

  //SE MANTIENE EL GET POR COMPATIBILIDAD CON CLIENTES QUE AUN LO USEN
  @Get('logout')
  logoutGet(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return this.logout(req, res);
  }
}
