import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, HttpStatus, UseGuards } from '@nestjs/common';
import { EstadosService } from './estados.service';
import { CreateEstadosDto } from './dto/create-estados.dto';
import { UpdateEstadosDto } from './dto/update-estados.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('estados')
export class EstadosController {
  constructor(private readonly estadosService: EstadosService) {}

  @Get()
  findAll() {
    return this.estadosService.findAll();
  }

  @Get(':id')
  findAllId(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idPais: number) {
    return this.estadosService.findAllId(idPais);
  }

  @Get('one/:id') //UN SOLO ESTADO PARA CUANDO SE EDITA
  findOneId(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idEstado: number) {
    return this.estadosService.findOneId(idEstado);
  }

}
