import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { DeduciblesService } from './deducibles.service';
import { CreateDeduciblesDto } from './dto/create-deducibles.dto';
import { UpdateDeduciblesDto } from './dto/update-deducibles.dto';

@Controller('deducibles')
export class DeduciblesController {
  constructor(private readonly deduciblesService: DeduciblesService) {}

  @Get()
  findAll() {
    return this.deduciblesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.deduciblesService.findOne(+id);
  }
}
