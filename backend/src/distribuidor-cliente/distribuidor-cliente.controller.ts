import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe, HttpStatus, Req } from '@nestjs/common';
import { DistribuidorClienteService } from './distribuidor-cliente.service';
import { CreateDistribuidorClienteDto } from './dto/create-distribuidor-cliente.dto';
import { UpdateDistribuidorClienteDto } from './dto/update-distribuidor-cliente.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('distribuidor-cliente')
export class DistribuidorClienteController {
  constructor(private readonly distribuidorClienteService: DistribuidorClienteService) {}

  @Post()
  create(@Body() distribuidorCliente: CreateDistribuidorClienteDto,@Req() req) {
    const { userId }=req.user;
    return this.distribuidorClienteService.create(distribuidorCliente,userId);
  }

  @Get(':id')
  findAll(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.distribuidorClienteService.findAll(id);
  }

  @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.distribuidorClienteService.remove(id,userId);
  }
}
