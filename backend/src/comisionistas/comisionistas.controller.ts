import { Controller, Get, Post, Body, Patch, Param, Delete, Req, UseGuards, ParseIntPipe, HttpStatus } from '@nestjs/common';
import { ComisionistasService } from './comisionistas.service';
import { CreateComisionistasDto } from './dto/create-comisionistas.dto';
import { UpdateComisionistasDto } from './dto/update-comisionistas.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('comisionistas')
export class ComisionistasController {
  constructor(private readonly comisionistasService: ComisionistasService) {}

  @Post()
  create(@Body() comisionista: CreateComisionistasDto,@Req() req) {
    const { userId }=req.user;
    return this.comisionistasService.create(comisionista,userId);
  }

  @Get()
  findAll() {
    return this.comisionistasService.findAll();
  }

  /* @Get(':id')
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.comisionistasService.findOne(id);
  } */

  @Patch(':id')
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() comisionista: UpdateComisionistasDto,@Req() req) {
    const { userId }=req.user;
    return this.comisionistasService.update(id, comisionista,userId);
  }

  @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.comisionistasService.remove(id,userId);
  }
}
