import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe, HttpStatus } from '@nestjs/common';
import { TipoMercanciaService } from './tipo-mercancia.service';
import { CreateTipoMercanciaDto } from './dto/create-tipo-mercancia.dto';
import { UpdateTipoMercanciaDto } from './dto/update-tipo-mercancia.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('tipo-mercancia')
export class TipoMercanciaController {
  constructor(private readonly tipoMercanciaService: TipoMercanciaService) {}

  @Get()
  findAll() {
    return this.tipoMercanciaService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.tipoMercanciaService.findOne(id);
  }
}
