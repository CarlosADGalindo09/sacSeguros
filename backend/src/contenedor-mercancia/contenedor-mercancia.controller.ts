import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe, HttpStatus, Req } from '@nestjs/common';
import { ContenedorMercanciaService } from './contenedor-mercancia.service';
import { CreateContenedorMercanciaDto } from './dto/create-contenedor-mercancia.dto';
import { UpdateContenedorMercanciaDto } from './dto/update-contenedor-mercancia.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('contenedor-mercancia')
export class ContenedorMercanciaController {
  constructor(private readonly contenedorMercanciaService: ContenedorMercanciaService) {}

  @Post()
  create(@Body() createContenedorMercanciaDto: CreateContenedorMercanciaDto,@Req() req) {
    const { userId }=req.user;
    const {idSeguroCSM,numContenedorCSM,idContenedorCSM}=createContenedorMercanciaDto
    const contenedorMercancia ={idSeguroCSM:idSeguroCSM,numContenedorCSM:numContenedorCSM,idContenedorCSM:idContenedorCSM,idUsuarioCSM:userId}
    return this.contenedorMercanciaService.create(contenedorMercancia,userId);
  }

  @Get() //OBTENEMOS LOS REGISTROS EN CONTENEDOR MERCANCIA EN NUEVO SEGURO
  findAllAdd(@Req() req) {
    const { userId }=req.user;
    return this.contenedorMercanciaService.findAllAdd(userId);
  }

  @Get(':id') //OBTENEMOS LOS REGISTROS EN CONTENEDOR MERCANCIA EN EDITAR SEGURO
  findAll(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.contenedorMercanciaService.findAll(id);
  }

  @Get('verify-contenedor/:numContenedor') //VERIFICAMOS EL NUM DE CONTENEDOR QUE NO EXISTA
  findOneContenedor(@Param('numContenedor') numContenedor: string) {
    return this.contenedorMercanciaService.findOneContenedor(numContenedor);
  }

  @Patch(':id')
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() updateContenedorMercanciaDto: UpdateContenedorMercanciaDto,@Req() req) {
    const { userId }=req.user;
    return this.contenedorMercanciaService.update(id, updateContenedorMercanciaDto,userId);
  }

  @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.contenedorMercanciaService.remove(id,userId);
  }
}
