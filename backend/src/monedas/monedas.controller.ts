import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, HttpStatus, UseGuards, Req } from '@nestjs/common';
import { MonedasService } from './monedas.service';
import { CreateMonedasDto } from './dto/create-monedas.dto';
import { UpdateMonedasDto } from './dto/update-monedas.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('monedas')
export class MonedasController {
  constructor(private readonly monedasService: MonedasService) {}

  @Post()
  create(@Body() moneda: CreateMonedasDto,@Req() req) {
    const { userId }=req.user;
    return this.monedasService.create(moneda,userId);
  }

  @Get()
  findAll() {
    return this.monedasService.findAll();
  }

  
  @Get('seguros/:id')
  findAllId(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idTipoSolicitud: number) {
    return this.monedasService.findAllId(idTipoSolicitud);
  }

  @Patch(':id')
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() moneda: UpdateMonedasDto,@Req() req) {
    const { userId }=req.user;
    return this.monedasService.update(id, moneda,userId);
  }

  @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.monedasService.remove(id,userId);
  }
}
