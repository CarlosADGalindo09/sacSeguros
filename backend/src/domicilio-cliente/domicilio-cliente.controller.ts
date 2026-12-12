import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
  ParseIntPipe,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { DomicilioClienteService } from './domicilio-cliente.service';
import { CreateDomicilioClienteDto } from './dto/create-domicilio-cliente.dto';
import { UpdateDomicilioClienteDto } from './dto/update-domicilio-cliente.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import {
  AccesoClienteGuard,
  ValidarAccesoCliente,
} from 'src/auth/acceso-cliente.guard';

//AccesoClienteGuard: LOS USUARIOS DEL CLIENTE (PERFIL 3) SOLO ACCEDEN A LO DE SU CLIENTE BASE
@UseGuards(JwtAuthGuard, AccesoClienteGuard)
@Controller('domicilio-cliente')
export class DomicilioClienteController {
  constructor(
    private readonly domicilioClienteService: DomicilioClienteService,
  ) {}

  @ValidarAccesoCliente({ tipo: 'cliente', body: 'idClienteDC' })
  @Post()
  create(@Body() domicilioCliente: CreateDomicilioClienteDto, @Req() req) {
    const { userId } = req.user;
    return this.domicilioClienteService.create(domicilioCliente, userId);
  }

  @ValidarAccesoCliente({ tipo: 'cliente', param: 'id' })
  @Get(':id')
  async findAll(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
  ) {
    return await this.domicilioClienteService.findAll(id);
  }

  /* @Get(':id')
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.domicilioClienteService.findOne(id);
  } */

  @ValidarAccesoCliente(
    { tipo: 'domicilio', param: 'id' },
    { tipo: 'cliente', body: 'idClienteDC', opcional: true },
  )
  @Patch(':id')
  update(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Body() domicilioCliente: UpdateDomicilioClienteDto,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.domicilioClienteService.update(id, domicilioCliente, userId);
  }

  @ValidarAccesoCliente({ tipo: 'domicilio', param: 'id' })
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
    return this.domicilioClienteService.remove(id, userId);
  }
}
