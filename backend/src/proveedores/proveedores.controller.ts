import { Controller, Get, Post, Body, Patch, Param, Delete, Req, ParseIntPipe, HttpStatus, UseGuards } from '@nestjs/common';
import { ProveedoresService } from './proveedores.service';
import { CreateProveedoresDto } from './dto/create-proveedores.dto';
import { UpdateProveedoresDto } from './dto/update-proveedores.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('proveedores')
export class ProveedoresController {
  constructor(private readonly proveedoresService: ProveedoresService) {}

  @Post()
  create(@Body() proveedor: CreateProveedoresDto,@Req() req) {
    const { userId }=req.user;
    return this.proveedoresService.create(proveedor,userId);
  }

  @Get()
  findAll() {
    return this.proveedoresService.findAll();
  }

  /* @Get(':id')
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.proveedoresService.findOne(id);
  } */

  @Patch(':id')
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() proveedor: UpdateProveedoresDto,@Req() req) {
    const { userId }=req.user;
    return this.proveedoresService.update(id, proveedor,userId);
  }

  @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.proveedoresService.remove(id,userId);
  }
}
