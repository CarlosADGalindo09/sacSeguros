import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, ParseIntPipe, HttpStatus } from '@nestjs/common';
import { CuotasProveedorService } from './cuotas-proveedor.service';
import { CreateCuotasProveedorDto } from './dto/create-cuotas-proveedor.dto';
import { UpdateCuotasProveedorDto } from './dto/update-cuotas-proveedor.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('cuotas-proveedor')
export class CuotasProveedorController {
  constructor(private readonly cuotasProveedorService: CuotasProveedorService) {}

  @Post()
  create(@Body() cuotasProveedor: CreateCuotasProveedorDto,@Req() req) {
    const { userId }=req.user;
    return this.cuotasProveedorService.create(cuotasProveedor,userId);
  }

  @Get()
  findAll() {
    return this.cuotasProveedorService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.cuotasProveedorService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() cuotasProveedor: UpdateCuotasProveedorDto,@Req() req) {
    const { userId }=req.user;
    return this.cuotasProveedorService.update(id, cuotasProveedor,userId);
  }

  /* @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.cuotasProveedorService.remove(id,userId);
  } */
}
