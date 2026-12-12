import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
  ParseIntPipe,
  HttpStatus,
} from '@nestjs/common';
import { ClienteBaseService } from './cliente-base.service';
import { CreateClienteBaseDto } from './dto/create-cliente-base.dto';
import { UpdateClienteBaseDto } from './dto/update-cliente-base.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { SoloPersonalGuard } from 'src/auth/solo-personal.guard';

@UseGuards(JwtAuthGuard)
@Controller('cliente-base')
export class ClienteBaseController {
  constructor(private readonly clienteBaseService: ClienteBaseService) {}

  @UseGuards(SoloPersonalGuard)
  @Post()
  create(@Body() clienteBase: CreateClienteBaseDto, @Req() req) {
    const { userId } = req.user;
    return this.clienteBaseService.create(clienteBase, userId);
  }

  @Get()
  findAll() {
    return this.clienteBaseService.findAll();
  }

  /* @Get(':id')
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.clienteBaseService.findOne(id);
  } */

  @UseGuards(SoloPersonalGuard)
  @Patch(':id')
  update(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Body() updateClienteBaseDto: UpdateClienteBaseDto,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.clienteBaseService.update(id, updateClienteBaseDto, userId);
  }

  @UseGuards(SoloPersonalGuard)
  @Delete(':id')
  remove(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.clienteBaseService.remove(id, userId);
  }
}
