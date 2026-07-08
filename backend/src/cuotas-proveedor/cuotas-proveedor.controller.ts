import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, ParseIntPipe, HttpStatus } from '@nestjs/common';
import { CuotasProveedorService } from './cuotas-proveedor.service';
import { CreateCuotasProveedorDto } from './dto/create-cuotas-proveedor.dto';
import { UpdateCuotasProveedorDto } from './dto/update-cuotas-proveedor.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('cuotas-proveedor')
export class CuotasProveedorController {
  constructor(private readonly cuotasProveedorService: CuotasProveedorService) {}

  @Get()
  findOne() {
    return this.cuotasProveedorService.findOne();
  }

  @Patch(':id')
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() cuotasProveedor: UpdateCuotasProveedorDto,@Req() req) {
    const { userId }=req.user;
    return this.cuotasProveedorService.update(id, cuotasProveedor,userId);
  }

}
