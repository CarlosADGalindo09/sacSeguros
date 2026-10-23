import { Controller, Get, Post, Body, Res, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';
import { CookieOptions, Request, Response } from 'express';
import { JwtAuthGuard } from './jwt-auth.guard';

const NOMBRE_COOKIE = 'tokenCookieUser';

//LAS MISMAS OPCIONES SE USAN PARA CREAR Y BORRAR LA COOKIE; SI NO COINCIDEN EL NAVEGADOR NO LA ELIMINA
const opcionesCookie = (): CookieOptions => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  path: '/',
});

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  //YA NO ES PUBLICO: CUALQUIERA PODIA CREAR UN USUARIO ADMINISTRADOR SIN SESION
  @UseGuards(JwtAuthGuard)
  @Post('register')
  register(@Body() usuario: RegisterAuthDto) {
    return this.authService.register(usuario);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() usuarioLogin: LoginAuthDto,@Res({ passthrough: true }) res: Response) {

    const {token,usuario}= await this.authService.login(usuarioLogin);

    res.cookie(NOMBRE_COOKIE,token,{
      ...opcionesCookie(),
      maxAge:1000*60*60*24,//24 HORAS
    });
    return usuario;
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMe(@Req() req) {
    const { userId }=req.user;
    return this.authService.getMe(userId);
  }

  //SIN GUARD: SI EL TOKEN YA EXPIRO TAMBIEN SE DEBE PODER BORRAR LA COOKIE (ANTES REGRESABA 401 Y LA COOKIE SE QUEDABA)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response){
    await this.authService.registrarCierreSesion(req.cookies?.[NOMBRE_COOKIE]);
    res.clearCookie(NOMBRE_COOKIE, opcionesCookie());
    return {message:'sesion_cerrada'};
  }

  //SE MANTIENE EL GET POR COMPATIBILIDAD CON CLIENTES QUE AUN LO USEN
  @Get('logout')
  logoutGet(@Req() req: Request, @Res({ passthrough: true }) res: Response){
    return this.logout(req, res);
  }

}
