import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, HttpStatus, UseGuards, Req, Res } from '@nestjs/common';
import { CarreterasService } from './carreteras.service';
import { CreateCarreterasDto } from './dto/create-carreteras.dto';
import { UpdateCarreterasDto } from './dto/update-carreteras.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@Controller('carreteras')
export class CarreterasController {
  constructor(private readonly carreterasService: CarreterasService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.carreterasService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.carreterasService.findOne(id);
  }
}
