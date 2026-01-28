import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe, HttpStatus, Req } from '@nestjs/common';
import { ComisionistaClienteService } from './comisionista-cliente.service';
import { CreateComisionistaClienteDto } from './dto/create-comisionista-cliente.dto';
import { UpdateComisionistaClienteDto } from './dto/update-comisionista-cliente.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('comisionista-cliente')
export class ComisionistaClienteController {
  constructor(private readonly comisionistaClienteService: ComisionistaClienteService) {}

  @Post()
  create(@Body() comisionistaCliente: CreateComisionistaClienteDto,@Req() req) {
    const { userId }=req.user;
    return this.comisionistaClienteService.create(comisionistaCliente,userId);
  }

  @Get(':id')
  findAll(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.comisionistaClienteService.findAll(id);
  }

  @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.comisionistaClienteService.remove(id,userId);
  }
}
