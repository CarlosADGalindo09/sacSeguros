import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, HttpStatus, UseGuards, Req } from '@nestjs/common';
import { TipoCambioService } from './tipo-cambio.service';
import { CreateTipoCambioDto } from './dto/create-tipo-cambio.dto';
import { UpdateTipoCambioDto } from './dto/update-tipo-cambio.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@Controller('tipo-cambio')
export class TipoCambioController {
  constructor(private readonly tipoCambioService: TipoCambioService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() tipoCambio: CreateTipoCambioDto,@Req() req) {
    const { userId }=req.user;
    return this.tipoCambioService.create(tipoCambio,userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.tipoCambioService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('calculo-certificado')
  findAllCalculoCertificado() {
    return this.tipoCambioService.findAllCalculoCertificado();
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.tipoCambioService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.tipoCambioService.remove(id,userId);
  }
}
