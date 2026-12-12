import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
  HttpStatus,
  Req,
} from '@nestjs/common';
import { ComisionistaClienteService } from './comisionista-cliente.service';
import { CreateComisionistaClienteDto } from './dto/create-comisionista-cliente.dto';
import { UpdateComisionistaClienteDto } from './dto/update-comisionista-cliente.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import {
  AccesoClienteGuard,
  ValidarAccesoCliente,
} from 'src/auth/acceso-cliente.guard';
import { SoloPersonalGuard } from 'src/auth/solo-personal.guard';

//AccesoClienteGuard: LOS USUARIOS DEL CLIENTE (PERFIL 3) SOLO ACCEDEN A LO DE SU CLIENTE BASE
@UseGuards(JwtAuthGuard, AccesoClienteGuard)
@Controller('comisionista-cliente')
export class ComisionistaClienteController {
  constructor(
    private readonly comisionistaClienteService: ComisionistaClienteService,
  ) {}

  //EL COMISIONISTA DETERMINA A QUIEN PAGA COMISION SAC: EL PERFIL 3 SOLO LO CONSULTA
  @UseGuards(SoloPersonalGuard)
  @ValidarAccesoCliente({ tipo: 'cliente', body: 'idClienteCC' })
  @Post()
  create(
    @Body() comisionistaCliente: CreateComisionistaClienteDto,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.comisionistaClienteService.create(comisionistaCliente, userId);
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
    return this.comisionistaClienteService.findAll(id);
  }

  @UseGuards(SoloPersonalGuard)
  @ValidarAccesoCliente({ tipo: 'comisionistaCliente', param: 'id' })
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
    return this.comisionistaClienteService.remove(id, userId);
  }
}
