import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
  HttpStatus,
  Req,
} from '@nestjs/common';
import { DistribuidorClienteService } from './distribuidor-cliente.service';
import { CreateDistribuidorClienteDto } from './dto/create-distribuidor-cliente.dto';
import { UpdateDistribuidorClienteDto } from './dto/update-distribuidor-cliente.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import {
  AccesoClienteGuard,
  ValidarAccesoCliente,
} from 'src/auth/acceso-cliente.guard';
import { SoloPersonalGuard } from 'src/auth/solo-personal.guard';

//AccesoClienteGuard: LOS USUARIOS DEL CLIENTE (PERFIL 3) SOLO ACCEDEN A LO DE SU CLIENTE BASE
@UseGuards(JwtAuthGuard, AccesoClienteGuard)
@Controller('distribuidor-cliente')
export class DistribuidorClienteController {
  constructor(
    private readonly distribuidorClienteService: DistribuidorClienteService,
  ) {}

  //EL DISTRIBUIDOR FIJA EL COSTO MINIMO DE CARGA DEL CLIENTE: EL PERFIL 3 SOLO LO CONSULTA
  @UseGuards(SoloPersonalGuard)
  @ValidarAccesoCliente({ tipo: 'cliente', body: 'idClienteDC' })
  @Post()
  create(
    @Body() distribuidorCliente: CreateDistribuidorClienteDto,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.distribuidorClienteService.create(distribuidorCliente, userId);
  }

  @ValidarAccesoCliente({ tipo: 'cliente', param: 'id' })
  @Get(':id')
  findAll(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
  ) {
    return this.distribuidorClienteService.findAll(id);
  }

  @UseGuards(SoloPersonalGuard)
  @ValidarAccesoCliente({ tipo: 'distribuidorCliente', param: 'id' })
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
    return this.distribuidorClienteService.remove(id, userId);
  }
}
