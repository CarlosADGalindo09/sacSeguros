import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, HttpStatus, UseGuards } from '@nestjs/common';
import { PaisesService } from './paises.service';
import { CreatePaisesDto } from './dto/create-paises.dto';
import { UpdatePaisesDto } from './dto/update-paises.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@Controller('paises')
export class PaisesController {
  constructor(private readonly paisesService: PaisesService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.paisesService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.paisesService.findOne(+id);
  }
}
