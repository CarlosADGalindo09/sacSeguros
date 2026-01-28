import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, HttpStatus, UseGuards } from '@nestjs/common';
import { TransportesService } from './transportes.service';
import { CreateTransportesDto } from './dto/create-transportes.dto';
import { UpdateTransportesDto } from './dto/update-transporte.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@Controller('transportes')
export class TransportesController {
  constructor(private readonly transportesService: TransportesService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.transportesService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.transportesService.findOne(id);
  }
}
