import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, HttpStatus, UseGuards } from '@nestjs/common';
import { MunicipiosSegurosService } from './municipios-seguros.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('municipios-seguros')
export class MunicipiosSegurosController {
  constructor(private readonly municipiosSegurosService: MunicipiosSegurosService) {}
  
  @Get()
  findAll() {
    return this.municipiosSegurosService.findAll();
  }

  @Get(':id')
  findAllId(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idEstado: number) {
    return this.municipiosSegurosService.findAllId(idEstado);
  }

}
