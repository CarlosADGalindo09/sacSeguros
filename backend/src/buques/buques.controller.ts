import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { BuquesService } from './buques.service';
import { CreateBuquesDto } from './dto/create-buques.dto';
import { UpdateBuquesDto } from './dto/update-buques.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('buques')
export class BuquesController {
  constructor(private readonly buquesService: BuquesService) {}

  @Get()
  findAll() {
    return this.buquesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.buquesService.findOne(+id);
  }

}
