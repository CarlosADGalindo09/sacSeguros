import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, ParseIntPipe, HttpStatus } from '@nestjs/common';
import { SegurosService } from './seguros.service';
import { CreateSegurosDto } from './dto/create-seguros.dto';
import { UpdateSegurosDto } from './dto/update-seguros.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('seguros')
export class SegurosController {
  constructor(private readonly segurosService: SegurosService) {}

  @Post()
  create(@Body() seguro: CreateSegurosDto,@Req() req) {
    const { userId }=req.user;
    return this.segurosService.create(seguro,userId);
  }

  @Get() //TODOS LOS SEGUROS
  findAll() {
    return this.segurosService.findAll();
  }

  @Get(':id') //MIS SEGUROS
  findAllMisSeguros(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idUsuario: number) {
    return this.segurosService.findAllMisSeguros(idUsuario);
  }

  @Get('detalles/:id') //MOSTRAR DETALLES DEL SEGURO
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.segurosService.findOne(id);
  }

  @Get('verify-contenedor/:numContenedor') //VERIFICAMOS SI EL NUM CONTENEDOR EXISTE
  findOneContenedor(@Param('numContenedor') numContenedor: string) {
    return this.segurosService.findOneContenedor(numContenedor);
  }

  @Patch(':id')
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() seguro: UpdateSegurosDto,@Req() req) {
    const { userId }=req.user;
    return this.segurosService.update(id, seguro,userId);
  }

  @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.segurosService.remove(id,userId);
  }

  @Delete('delete-contenedores-cajas/:id')
  removeContenedoresCajas(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.segurosService.removeContenedoresCajas(userId);
  }
}
