import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, HttpStatus, UseGuards, Req } from '@nestjs/common';
import { MonedasService } from './monedas.service';
import { CreateMonedasDto } from './dto/create-monedas.dto';
import { UpdateMonedasDto } from './dto/update-monedas.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@Controller('monedas')
export class MonedasController {
  constructor(private readonly monedasService: MonedasService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() moneda: CreateMonedasDto,@Req() req) {
    const { userId }=req.user;
    return this.monedasService.create(moneda,userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.monedasService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.monedasService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() moneda: UpdateMonedasDto,@Req() req) {
    const { userId }=req.user;
    return this.monedasService.update(id, moneda,userId);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.monedasService.remove(id,userId);
  }
}
