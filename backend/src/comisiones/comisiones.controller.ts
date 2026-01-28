import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe, HttpStatus, Req } from '@nestjs/common';
import { ComisionesService } from './comisiones.service';
import { CreateComisionesDto } from './dto/create-comisiones.dto';
import { UpdateComisionesDto } from './dto/update-comisiones.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('comisiones')
export class ComisionesController {
  constructor(private readonly comisionesService: ComisionesService) {}

  @Post()
  create(@Body() comision: CreateComisionesDto,@Req() req) {
    const { userId }=req.user;
    return this.comisionesService.create(comision,userId);
  }

  @Get()
  findAll() {
    return this.comisionesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.comisionesService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() comision: UpdateComisionesDto,@Req() req) {
    const { userId }=req.user;
    return this.comisionesService.update(id, comision,userId);
  }

  @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.comisionesService.remove(id,userId);
  }
}
