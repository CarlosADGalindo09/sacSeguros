import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, HttpStatus, UseGuards, Req } from '@nestjs/common';
import { VehiculosService } from './vehiculos.service';
import { CreateVehiculosDto } from './dto/create-vehiculos.dto';
import { UpdateVehiculosDto } from './dto/update-vehiculos.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@Controller('vehiculos')
export class VehiculosController {
  constructor(private readonly vehiculosService: VehiculosService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() vehiculo: CreateVehiculosDto,@Req() req) {
    const { userId }=req.user;
    return this.vehiculosService.create(vehiculo,userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.vehiculosService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.vehiculosService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() vehiculo: UpdateVehiculosDto,@Req() req) {
    const { userId }=req.user;
    return this.vehiculosService.update(id, vehiculo,userId);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.vehiculosService.remove(id,userId);
  }
}
