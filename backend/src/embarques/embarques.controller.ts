import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, HttpStatus, UseGuards } from '@nestjs/common';
import { EmbarquesService } from './embarques.service';
import { CreateEmbarquesDto } from './dto/create-embarques.dto';
import { UpdateEmbarquesDto } from './dto/update-embarques.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@Controller('embarques')
export class EmbarquesController {
  constructor(private readonly embarquesService: EmbarquesService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.embarquesService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.embarquesService.findOne(id);
  }
}
