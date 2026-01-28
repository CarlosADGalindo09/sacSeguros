import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, ParseIntPipe, HttpStatus } from '@nestjs/common';
import { ContenedorContenedorService } from './contenedor-contenedor.service';
import { CreateContenedorContenedorDto } from './dto/create-contenedor-contenedor.dto';
import { UpdateContenedorContenedorDto } from './dto/update-contenedor-contenedor.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('contenedor-contenedor')
export class ContenedorContenedorController {
  constructor(private readonly contenedorContenedorService: ContenedorContenedorService) {}

  @Post()
  create(@Body() createContenedorContenedorDto: CreateContenedorContenedorDto,@Req() req) {
    const { userId }=req.user;
    createContenedorContenedorDto.idUsuarioCSC=userId;
    return this.contenedorContenedorService.create(createContenedorContenedorDto,userId);
  }

  @Get()
  findAllAdd(@Req() req) {
    const { userId }=req.user;
    return this.contenedorContenedorService.findAllAdd(userId);
  }

  @Get(':id')
  findAll(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.contenedorContenedorService.findAll(id);
  }

  @Patch(':id')
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() updateContenedorContenedorDto: UpdateContenedorContenedorDto,@Req() req) {
    const { userId }=req.user;
    return this.contenedorContenedorService.update(id, updateContenedorContenedorDto,userId);
  }

  @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.contenedorContenedorService.remove(id,userId);
  }
}
