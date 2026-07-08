import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe, HttpStatus } from '@nestjs/common';
import { ClaveProductoSatService } from './clave-producto-sat.service';
import { CreateClaveProductoSatDto } from './dto/create-clave-producto-sat.dto';
import { UpdateClaveProductoSatDto } from './dto/update-clave-producto-sat.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('clave-producto-sat')
export class ClaveProductoSatController {
  constructor(private readonly claveProductoSatService: ClaveProductoSatService) {}

  @Get()
  findAll() {
    return this.claveProductoSatService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.claveProductoSatService.findOne(id);
  }

}
