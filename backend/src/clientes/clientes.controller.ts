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
  Query,
} from '@nestjs/common';
import { ConsultaPaginadaDto } from 'src/api/paginacion';
import { ClientesService } from './clientes.service';
import { CreateClientesDto } from './dto/create-clientes.dto';
import { UpdateClientesDto } from './dto/update-clientes.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import {
  AccesoClienteGuard,
  ValidarAccesoCliente,
} from 'src/auth/acceso-cliente.guard';
import { SoloPersonalGuard } from 'src/auth/solo-personal.guard';
import { PERFIL_PERSONAL_CLIENTE } from 'src/perfiles/permisos.constants';

//AccesoClienteGuard: LOS USUARIOS DEL CLIENTE (PERFIL 3) SOLO ACCEDEN A LO DE SU CLIENTE BASE
@UseGuards(JwtAuthGuard, AccesoClienteGuard)
@Controller('clientes')
export class ClientesController {
  constructor(private readonly clientesService: ClientesService) {}

  @Post()
  create(@Body() clientes: CreateClientesDto, @Req() req) {
    const { userId } = req.user;
    clientes.idUsuarioC = userId;
    return this.clientesService.create(clientes, userId);
  }

  @UseGuards(SoloPersonalGuard)
  @Get()
  findAll() {
    return this.clientesService.findAll();
  }

  //REN-02: LISTADO PAGINADO (?page, pageSize, q, estatus, desde, hasta). VA ANTES DE @Get(':id')
  @Get('listado')
  listado(@Query() consulta: ConsultaPaginadaDto, @Req() req) {
    return this.clientesService.listado(
      consulta,
      req.user.userId,
      Number(req.user.rol) === PERFIL_PERSONAL_CLIENTE,
    );
  }

  @Get(':id') //EL USUARIO DEL CLIENTE SOLO CONSULTA LOS SUYOS: SE USA EL USUARIO DE LA SESION, NO EL DE LA URL
  findAllId(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Req() req,
  ) {
    return this.clientesService.findAllId(
      Number(req.user.rol) === PERFIL_PERSONAL_CLIENTE ? req.user.userId : id,
    );
  }

  @ValidarAccesoCliente({ tipo: 'clienteBase', param: 'id' })
  @Get('seguros/:id') //OBTENEMOS TODOS LOS CLIENTES DEL BENEFICIARIO SELECCIONADO CON EL CLIENTEBASE
  findAllIdSeguros(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
  ) {
    return this.clientesService.findAllIdSeguros(id);
  }

  @ValidarAccesoCliente({ tipo: 'cliente', param: 'id' })
  @Get('detalles/:id') //SE USA EN CLIENTES PARA ENTRAR A LOS DETALLES
  findOne(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
  ) {
    return this.clientesService.findOne(id);
  }

  @ValidarAccesoCliente({ tipo: 'cliente', param: 'id' })
  @Patch(':id') //EDITAR
  update(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Body() clientes: UpdateClientesDto,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.clientesService.update(id, clientes, userId);
  }

  //SEG-13: PATCH PARA BLOQUEAR/DESBLOQUEAR. EL GET SE MANTIENE POR COMPATIBILIDAD
  @UseGuards(SoloPersonalGuard)
  @Patch('bloqueo/:id') //EN CLIENTES SE BLOQUEA PARA QUE NO SE PUEDA HACER SOLICITUDES
  bloqueoClientePatch(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    idCliente: number,
  ) {
    return this.bloqueoCliente(idCliente);
  }

  @UseGuards(SoloPersonalGuard)
  @Get('bloqueo/:id') //OBSOLETO: USAR PATCH bloqueo/:id
  bloqueoCliente(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    idCliente: number,
  ) {
    return this.clientesService.bloqueoCliente(idCliente);
  }

  @ValidarAccesoCliente({ tipo: 'cliente', param: 'id' })
  @Delete(':id') //ELIMINAR
  remove(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.clientesService.remove(id, userId);
  }
}
