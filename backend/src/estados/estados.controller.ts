import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, HttpStatus, UseGuards } from '@nestjs/common';
import { EstadosService } from './estados.service';
import { CreateEstadosDto } from './dto/create-estados.dto';
import { UpdateEstadosDto } from './dto/update-estados.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@Controller('estados')
export class EstadosController {
  constructor(private readonly estadosService: EstadosService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.estadosService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.estadosService.findOne(+id);
  }
}
