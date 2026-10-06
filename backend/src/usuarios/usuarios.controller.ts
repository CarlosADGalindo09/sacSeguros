import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, HttpStatus, UseGuards, Req } from '@nestjs/common';
import { UsuariosService } from './usuarios.service';
import { CreateUsuariosDto } from './dto/create-usuarios.dto';
import { UpdateUsuariosDto } from './dto/update-usuarios.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() usuario: CreateUsuariosDto,@Req() req) {
    const { userId }=req.user;
    return this.usuariosService.create(usuario,userId);
  }

  @Post('forgotPassword') //CORREO DE OLVIDO DE CONTRASEÑA
  forgotPassword(@Body() email: any) {
    return this.usuariosService.forgotPassword(email);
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
