import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, HttpStatus, UseGuards, Req } from '@nestjs/common';
import { TransportistasService } from './transportistas.service';
import { CreateTransportistasDto } from './dto/create-transportistas.dto';
import { UpdateTransportistasDto } from './dto/update-transportistas.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('transportistas')
export class TransportistasController {
  constructor(private readonly transportistasService: TransportistasService) {}

  @Post()
  create(@Body() transportista: CreateTransportistasDto,@Req() req) {
    const { userId }=req.user;
    return this.transportistasService.create(transportista,userId);
  }

  @Get()
  findAll() {
    return this.transportistasService.findAll();
  }

  @Patch(':id')
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() transportista: UpdateTransportistasDto,@Req() req) {
    const { userId }=req.user;
    return this.transportistasService.update(id, transportista,userId);
  }

  @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.transportistasService.remove(id,userId);
  }
}
