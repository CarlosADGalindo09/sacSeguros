import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { PerfilesService } from './perfiles.service';
import { CreatePerfilesDto } from './dto/create-perfiles.dto';
import { UpdatePerfilesDto } from './dto/update-perfiles.dto';

@Controller('perfiles')
export class PerfilesController {
  constructor(private readonly perfilesService: PerfilesService) {}

  @Post()
  create(@Body() createPerfilesDto: CreatePerfilesDto) {
    return this.perfilesService.create(createPerfilesDto);
  }

  @Get()
  findAll() {
    return this.perfilesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.perfilesService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updatePerfilesDto: UpdatePerfilesDto) {
    return this.perfilesService.update(+id, updatePerfilesDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.perfilesService.remove(+id);
  }
}
