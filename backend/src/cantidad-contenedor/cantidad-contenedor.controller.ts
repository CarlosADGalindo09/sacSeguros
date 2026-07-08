import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, ParseIntPipe, HttpStatus, Query } from '@nestjs/common';
import { CantidadContenedorService } from './cantidad-contenedor.service';
import { CreateCantidadContenedorDto } from './dto/create-cantidad-contenedor.dto';
import { UpdateCantidadContenedorDto } from './dto/update-cantidad-contenedor.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('cantidad-contenedor')
export class CantidadContenedorController {
  constructor(private readonly cantidadContenedorService: CantidadContenedorService) {}

  @Post()
  create(@Body() createCantidadContenedorDto: CreateCantidadContenedorDto,@Req() req) {
    const { userId }=req.user;
    return this.cantidadContenedorService.create(createCantidadContenedorDto);
  }

  @Get('proveedor-uno')
  findAllProveedorUno() {
    return this.cantidadContenedorService.findAllProveedorUno();
  }

  @Get('proveedor-dos')
  findAllProveedorDos() {
    return this.cantidadContenedorService.findAllProveedorDos();
  }

  @Get(':id')
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.cantidadContenedorService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() updateCantidadContenedorDto: UpdateCantidadContenedorDto,@Req() req) {
    const { userId }=req.user;
    return this.cantidadContenedorService.update(id, updateCantidadContenedorDto);
  }

  @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.cantidadContenedorService.remove(id);
  }
}
