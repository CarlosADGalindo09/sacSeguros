import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, HttpStatus, UseGuards } from '@nestjs/common';
import { MunicipiosSegurosService } from './municipios-seguros.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@Controller('municipios-seguros')
export class MunicipiosSegurosController {
  constructor(private readonly municipiosSegurosService: MunicipiosSegurosService) {}

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findAll(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idEstado: number) {
    return this.municipiosSegurosService.findAll(idEstado);
  }

}
