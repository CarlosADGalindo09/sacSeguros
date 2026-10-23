import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, HttpStatus, UseGuards, Req, HttpCode } from '@nestjs/common';
import { UsuariosService } from './usuarios.service';
import { CreateUsuariosDto } from './dto/create-usuarios.dto';
import { UpdateUsuariosDto } from './dto/update-usuarios.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { RecuperarPasswordService } from './recuperar-password.service';
import { RestablecerPasswordDto, SolicitarRecuperacionDto, ValidarRecuperacionDto } from './dto/recuperar-password.dto';

@Controller('usuarios')
export class UsuariosController {
  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly recuperarPasswordService: RecuperarPasswordService,
  ) {}

  @UseGuards(JwtAuthGuard)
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

  /* @UseGuards(JwtAuthGuard)
  @Get('emails')  //OBTENEMOS TODOS LOS CORREOS DE LOS QUE SON ADMINISTRADORES
  findAllEmail() {
    return this.usuariosService.findAllEmail();
  } */

  @UseGuards(JwtAuthGuard) 
  @Patch(':id') //EDITAR USUARIO
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() usuario: UpdateUsuariosDto,@Req() req) {
    const { userId }=req.user;
    return this.usuariosService.update(id, usuario,userId);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('confirm/:id') //CONFIRMAMOS TERMINOS Y CONDICIONES
  confirmTerminos(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() usuario: UpdateUsuariosDto) {
    return this.usuariosService.confirmTerminos(id, usuario);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.usuariosService.remove(id,userId);
  }
}
