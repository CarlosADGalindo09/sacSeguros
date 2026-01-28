import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, HttpStatus, UseGuards, Req } from '@nestjs/common';
import { UsuariosService } from './usuarios.service';
import { CreateUsuariosDto } from './dto/create-usuarios.dto';
import { UpdateUsuariosDto } from './dto/update-usuarios.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Post()
  create(@Body() usuario: CreateUsuariosDto,@Req() req) {
    const { userId }=req.user;
    return this.usuariosService.create(usuario,userId);
  }

  @Get()
  findAll() {
    return this.usuariosService.findAll();
  }

  @Get('verifyConfirm/:id')
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.usuariosService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() usuario: UpdateUsuariosDto,@Req() req) {
    const { userId }=req.user;
    return this.usuariosService.update(id, usuario,userId);
  }

  @Patch('confirm/:id')
  confirmTerminos(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() usuario: UpdateUsuariosDto) {
    return this.usuariosService.confirmTerminos(id, usuario);
  }

  @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.usuariosService.remove(id,userId);
  }
}
