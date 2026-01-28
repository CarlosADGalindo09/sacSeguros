import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, HttpStatus, UseGuards, Req } from '@nestjs/common';
import { CajaMercanciaService } from './caja-mercancia.service';
import { CreateCajaMercanciaDto } from './dto/create-caja-mercancia.dto';
import { UpdateCajaMercanciaDto } from './dto/update-caja-mercancia.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('caja-mercancia')
export class CajaMercanciaController {
  constructor(private readonly cajaMercanciaService: CajaMercanciaService) {}

  @Post()
  create(@Body() createCajaMercanciaDto: CreateCajaMercanciaDto,@Req() req) {
    const { userId }=req.user;
    createCajaMercanciaDto.idUsuarioCSM=userId;
    return this.cajaMercanciaService.create(createCajaMercanciaDto,userId);
  }

  @Get()
  findAllAdd(@Req() req) {
    const { userId }=req.user;
    return this.cajaMercanciaService.findAllAdd(userId);
  }

  @Get(':id')
  findAll(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.cajaMercanciaService.findAll(id);
  }

  @Patch(':id')
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() updateCajaMercanciaDto: UpdateCajaMercanciaDto,@Req() req) {
    const { userId }=req.user;
    return this.cajaMercanciaService.update(id, updateCajaMercanciaDto,userId);
  }

  @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.cajaMercanciaService.remove(id,userId);
  }
}
