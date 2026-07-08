import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, HttpStatus, UseGuards, Req } from '@nestjs/common';
import { ContenedoresService } from './contenedores.service';
import { CreateContenedoresDto } from './dto/create-contenedores.dto';
import { UpdateContenedoresDto } from './dto/update-contenedores.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('contenedores')
export class ContenedoresController {
  constructor(private readonly contenedoresService: ContenedoresService) {}

  
  @Post()
  async create(@Body() contenedor: CreateContenedoresDto,@Req() req) {
    const { userId }=req.user;
    return this.contenedoresService.create(contenedor,userId);   
  }

  @Get()
  findAll() {
    return this.contenedoresService.findAll();
  }

  @Get('seguros/:id')
  findAllId(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.contenedoresService.findAllId(id);
  }

  @Get(':id')
  findOneId(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.contenedoresService.findOneId(id);
  }

/*@UseGuards(JwtAuthGuard)
  @Get(':name')
  findOneName(@Param('name') name: string) {
    return this.contenedoresService.findOneName(name);
  } */

  @Patch(':id')
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() contenedor: UpdateContenedoresDto,@Req() req) {
    const { userId }=req.user;
    return this.contenedoresService.update(id, contenedor,userId);
  }

  @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.contenedoresService.remove(id,userId);
  }
}
