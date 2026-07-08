import { Controller, Get, Post, Body, Patch, Param, Delete, Req, ParseIntPipe, HttpStatus, UseGuards } from '@nestjs/common';
import { DomicilioClienteService } from './domicilio-cliente.service';
import { CreateDomicilioClienteDto } from './dto/create-domicilio-cliente.dto';
import { UpdateDomicilioClienteDto } from './dto/update-domicilio-cliente.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('domicilio-cliente')
export class DomicilioClienteController {
  constructor(private readonly domicilioClienteService: DomicilioClienteService) {}

  @Post()
  create(@Body() domicilioCliente: CreateDomicilioClienteDto,@Req() req) {
    const { userId }=req.user;
    return this.domicilioClienteService.create(domicilioCliente,userId);
  }

  @Get(':id')
  async findAll(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return await this.domicilioClienteService.findAll(id);
  }

  /* @Get(':id')
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.domicilioClienteService.findOne(id);
  } */

  @Patch(':id')
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() domicilioCliente: UpdateDomicilioClienteDto,@Req() req) {
    const { userId }=req.user;
    return this.domicilioClienteService.update(id, domicilioCliente,userId);
  }

  @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.domicilioClienteService.remove(id,userId);
  }
}
