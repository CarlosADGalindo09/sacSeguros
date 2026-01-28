import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, ParseIntPipe, HttpStatus } from '@nestjs/common';
import { RangoComisionService } from './rango-comision.service';
import { CreateRangoComisionDto } from './dto/create-rango-comision.dto';
import { UpdateRangoComisionDto } from './dto/update-rango-comision.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('rango-comision')
export class RangoComisionController {
  constructor(private readonly rangoComisionService: RangoComisionService) {}

  @Post()
  create(@Body() createRangoComisionDto: CreateRangoComisionDto,@Req() req) {
    const { userId }=req.user;
    createRangoComisionDto.idUsuarioRC=userId;
    return this.rangoComisionService.create(createRangoComisionDto,userId);
  }

  @Post('update')
  createUpdate(@Body() createRangoComisionDto: CreateRangoComisionDto,@Req() req) {
    const { userId }=req.user;
    return this.rangoComisionService.create(createRangoComisionDto,userId);
  }

  @Get()
  findAllAdd(@Req() req) {
    const { userId }=req.user;
    return this.rangoComisionService.findAllAdd(userId);
  }

  @Get(':id')
  findAll(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.rangoComisionService.findAll(id);
  }

  @Patch(':id')
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() updateRangoComisionDto: UpdateRangoComisionDto,@Req() req) {
    const { userId }=req.user;
    return this.rangoComisionService.update(id, updateRangoComisionDto,userId);
  }

  @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.rangoComisionService.remove(id,userId);
  }
}
