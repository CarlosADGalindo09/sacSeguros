import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, HttpStatus, UseGuards, Req, HttpCode, ForbiddenException } from '@nestjs/common';
import { UsuariosService } from './usuarios.service';
import { CreateUsuariosDto } from './dto/create-usuarios.dto';
import { UpdateUsuariosDto } from './dto/update-usuarios.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { PermisoGuard, RequierePermiso } from 'src/perfiles/permiso.guard';
import { RecuperarPasswordService } from './recuperar-password.service';
import { RestablecerPasswordDto, SolicitarRecuperacionDto, ValidarRecuperacionDto } from './dto/recuperar-password.dto';
import { CambiarPasswordDto, CambiarPasswordSafelinkDto } from './dto/cambiar-password.dto';

//CREAR, EDITAR Y DESACTIVAR USUARIOS SOLO CON EL MODULO DE USUARIOS (ANTES CUALQUIER SESION PODIA EDITAR A CUALQUIER USUARIO)
const PERMISO_USUARIOS = '/configuracion/usuarios';

@Controller('usuarios')
export class UsuariosController {
  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly recuperarPasswordService: RecuperarPasswordService,
  ) {}

  @UseGuards(JwtAuthGuard, PermisoGuard)
  @RequierePermiso(PERMISO_USUARIOS)
  @Post()
  create(@Body() usuario: CreateUsuariosDto,@Req() req) {
    const { userId }=req.user;
    return this.usuariosService.create(usuario,userId);
  }

  //RECUPERACION DE CONTRASEÑA (SIN SESION): SE MANDA UN ENLACE AL CORREO PARA CAPTURAR UNA NUEVA
  @HttpCode(HttpStatus.OK)
  @Post('forgotPassword')
  forgotPassword(@Body() { correoU }: SolicitarRecuperacionDto) {
    return this.recuperarPasswordService.solicitar(correoU);
  }

  @HttpCode(HttpStatus.OK)
  @Post('reset-password/validar') //VERIFICA QUE EL ENLACE SIGA VIGENTE
  validarRecuperacion(@Body() { token }: ValidarRecuperacionDto) {
    return this.recuperarPasswordService.validar(token);
  }

  @HttpCode(HttpStatus.OK)
  @Post('reset-password') //GUARDA LA NUEVA CONTRASEÑA
  restablecerPassword(@Body() { token, passwordU }: RestablecerPasswordDto) {
    return this.recuperarPasswordService.restablecer(token, passwordU);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.usuariosService.findAll();
  }

  //EL USUARIO DE LA SESION CAMBIA SU CONTRASEÑA (PIDE LA ACTUAL). VA ANTES DE ':id' PARA QUE NO LA TOME COMO ID
  @UseGuards(JwtAuthGuard)
  @Patch('mi-contrasena')
  cambiarMiPassword(@Body() datos: CambiarPasswordDto, @Req() req) {
    return this.usuariosService.cambiarPassword(req.user.userId, datos);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('mi-contrasena-safelink')
  cambiarMiPasswordSafelink(@Body() { contrasenaSafelinkU }: CambiarPasswordSafelinkDto, @Req() req) {
    return this.usuariosService.cambiarPasswordSafelink(req.user.userId, contrasenaSafelinkU);
  }

  @UseGuards(JwtAuthGuard, PermisoGuard)
  @RequierePermiso(PERMISO_USUARIOS)
  @Patch(':id') //EDITAR USUARIO
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() usuario: UpdateUsuariosDto,@Req() req) {
    const { userId }=req.user;
    return this.usuariosService.update(id, usuario,userId);
  }

  //CONFIRMAMOS TERMINOS Y CONDICIONES: SOLO EL PROPIO USUARIO Y SOLO ESE DATO (ANTES ACEPTABA CUALQUIER CAMPO, INCLUSO EL PERFIL)
  @UseGuards(JwtAuthGuard)
  @Patch('confirm/:id')
  confirmTerminos(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Req() req) {
    if (id !== Number(req.user.userId)) {
      throw new ForbiddenException('Solo puedes confirmar tus propios términos y condiciones');
    }
    return this.usuariosService.confirmTerminos(id, { primeraVezU: 0 });
  }

  @UseGuards(JwtAuthGuard, PermisoGuard)
  @RequierePermiso(PERMISO_USUARIOS)
  @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.usuariosService.remove(id,userId);
  }
}
