import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, HttpStatus, UseGuards } from '@nestjs/common';
import { MunicipiosService } from './municipios.service';
import { CreateMunicipiosDto } from './dto/create-municipios.dto';
import { UpdateMunicipiosDto } from './dto/update-municipios.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@Controller('municipios')
export class MunicipiosController {
  constructor(private readonly municipiosService: MunicipiosService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.municipiosService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOneMunicipio(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.municipiosService.findOneMunicipio(id);
  }
}
