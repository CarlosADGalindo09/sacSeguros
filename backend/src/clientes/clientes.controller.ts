import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, ParseIntPipe, HttpStatus } from '@nestjs/common';
import { ClientesService } from './clientes.service';
import { CreateClientesDto } from './dto/create-clientes.dto';
import { UpdateClientesDto } from './dto/update-clientes.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('clientes')
export class ClientesController {
  constructor(private readonly clientesService: ClientesService) {}

  @Post()
  create(@Body() clientes: CreateClientesDto,@Req() req) {
    const { userId }=req.user;
    clientes.idUsuarioC=userId;
    return this.clientesService.create(clientes,userId);
  }

  @Get()
  findAll() {
    return this.clientesService.findAll();
  }

  @Get(':id')
  findAllId(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.clientesService.findAllId(id);
  }

  @Get('seguros/:id') //OBTENEMOS TODOS LOS CLIENTES DEL BENEFICIARIO SELECCIONADO CON EL CLIENTEBASE
  findAllIdSeguros(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.clientesService.findAllIdSeguros(id);
  }

  @Get('detalles/:id')  //SE USA EN CLIENTES PARA ENTRAR A LOS DETALLES
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.clientesService.findOne(id);
  }

  @Patch(':id') //EDITAR
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() clientes: UpdateClientesDto,@Req() req) {
    const { userId }=req.user;
    return this.clientesService.update(id, clientes,userId);
  }

  @Get('bloqueo/:id') //EN CLIENTES SE BLOQUEA PARA QUE NO SE PUEDA HACER SOLICITUDES
  bloqueoCliente(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idCliente: number) {
    return this.clientesService.bloqueoCliente(idCliente);
  }

  @Delete(':id')  //ELIMINAR
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.clientesService.remove(id,userId);
  }
}
