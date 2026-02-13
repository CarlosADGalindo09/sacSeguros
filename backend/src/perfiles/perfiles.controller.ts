import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { PerfilesService } from './perfiles.service';
import { CreatePerfilesDto } from './dto/create-perfiles.dto';
import { UpdatePerfilesDto } from './dto/update-perfiles.dto';

@Controller('perfiles')
export class PerfilesController {
  constructor(private readonly perfilesService: PerfilesService) {}


  @Get()
  findAll() {
    return this.perfilesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.perfilesService.findOne(+id);
  }
}
