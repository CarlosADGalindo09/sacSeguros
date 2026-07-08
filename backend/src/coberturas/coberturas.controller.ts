import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { CoberturasService } from './coberturas.service';
import { CreateCoberturasDto } from './dto/create-coberturas.dto';
import { UpdateCoberturasDto } from './dto/update-coberturas.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('coberturas')
export class CoberturasController {
  constructor(private readonly coberturasService: CoberturasService) {}

  @Get()
  findAll() {
    return this.coberturasService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.coberturasService.findOne(+id);
  }
}
