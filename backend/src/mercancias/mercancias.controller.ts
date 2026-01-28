import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, HttpStatus, UseGuards, Req } from '@nestjs/common';
import { MercanciasService } from './mercancias.service';
import { CreateMercanciasDto } from './dto/create-mercancias.dto';
import { UpdateMercanciasDto } from './dto/update-mercancias.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@Controller('mercancias')
export class MercanciasController {
  constructor(private readonly mercanciasService: MercanciasService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() mercancia: CreateMercanciasDto,@Req() req) {
    const { userId }=req.user;
    return this.mercanciasService.create(mercancia,userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.mercanciasService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.mercanciasService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() mercancia: UpdateMercanciasDto,@Req() req) {
    const { userId }=req.user;
    return this.mercanciasService.update(id, mercancia,userId);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.mercanciasService.remove(id,userId);
  }
}
