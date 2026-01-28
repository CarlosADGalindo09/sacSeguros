import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, HttpStatus, UseGuards, Req } from '@nestjs/common';
import { TrasladosService } from './traslados.service';
import { CreateTrasladosDto } from './dto/create-traslados.dto';
import { UpdateTrasladosDto } from './dto/update-traslados.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@Controller('traslados')
export class TrasladosController {
  constructor(private readonly trasladosService: TrasladosService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() traslado: CreateTrasladosDto,@Req() req) {
    const { userId }=req.user;
    return this.trasladosService.create(traslado,userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.trasladosService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.trasladosService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() traslado: UpdateTrasladosDto,@Req() req) {
    const { userId }=req.user;
    return this.trasladosService.update(id, traslado,userId);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.trasladosService.remove(id,userId);
  }
}
