import { Controller, Get, Post, Body, Patch, Param, Delete, Res, HttpException, HttpStatus, UseGuards, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';
import { Response } from 'express';
import { serialize } from 'cookie';
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() usuario: RegisterAuthDto) {
    return this.authService.register(usuario);
  }

  @Post('login')
  async login(@Body() usuarioLogin: LoginAuthDto,@Res({ passthrough: true }) res: Response) {

    const {token,usuario}= await this.authService.login(usuarioLogin);

    res.cookie('tokenCookieUser',token,{
      httpOnly:true,
      secure:process.env.NODE_ENV==='production',
      sameSite:'strict',
      maxAge:1000*60*60*24,//24 HORAS
      path: '/',
    });
    return usuario;
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMe(@Req() req) {
    const { userId }=req.user;
    const user = await this.authService.getMe(userId);
    return user
  }

  @UseGuards(JwtAuthGuard)
  @Get('logout')
  logout(@Res() res: Response){
    res.clearCookie('tokenCookieUser',{path: '/'});
    return res.status(200).json({message:'sesion_cerrada'});
  }

}
