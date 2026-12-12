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
  Res,
  HttpCode,
  Query,
} from '@nestjs/common';
import { PERFIL_PERSONAL_CLIENTE } from 'src/perfiles/permisos.constants';
import { ConsultaPaginadaDto } from 'src/api/paginacion';
import { CotizacionesService } from './cotizaciones.service';
import { CreateCotizacionesDto } from './dto/create-cotizaciones.dto';
import { UpdateCotizacionesDto } from './dto/update-cotizaciones.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { SoloPersonalGuard } from 'src/auth/solo-personal.guard';
import {
  AccesoClienteGuard,
  ValidarAccesoCliente,
} from 'src/auth/acceso-cliente.guard';
import { Response } from 'express';

//AccesoClienteGuard: LOS USUARIOS DEL CLIENTE (PERFIL 3) SOLO ACCEDEN A SUS PROPIOS DOCUMENTOS
@UseGuards(JwtAuthGuard, AccesoClienteGuard)
@Controller('cotizaciones')
export class CotizacionesController {
  constructor(private readonly cotizacionesService: CotizacionesService) {}

  @Post()
  create(@Body() cotizacion: CreateCotizacionesDto, @Req() req) {
    return this.cotizacionesService.create(cotizacion, req.user);
  }

  //CATALOGO PARA EL COMBO DE AGENTE ASOCIADO (VA ANTES DE ':id' PARA QUE NO LO ATRAPE ESA RUTA)
  @Get('agentes')
  findAgentes(@Req() req) {
    return this.cotizacionesService.findAgentes(req.user);
  }

  @UseGuards(SoloPersonalGuard)
  @Get() //TODAS LAS COTIZACIONES
  findAll() {
    return this.cotizacionesService.findAll();
  }

  @UseGuards(SoloPersonalGuard)
  @Get('activas-mercancia') //LAS ACTIVAS PARA UTILIZAR EN CALCULO DE SEGURO EN MERCANCIAS
  findAllActivasMercancia() {
    return this.cotizacionesService.findAllActivasMercancia();
  }

  @UseGuards(SoloPersonalGuard)
  @Get('activas-contenedor') //LAS ACTIVAS PARA UTILIZAR EN CALCULO DE SEGURO EN CONTENEDOR
  findAllActivasContenedor() {
    return this.cotizacionesService.findAllActivasContenedor();
  }

  //REN-02: LISTADO PAGINADO (?page, pageSize, q, estatus, desde, hasta). VA ANTES DE @Get(':id')
  @Get('listado')
  listado(@Query() consulta: ConsultaPaginadaDto, @Req() req) {
    return this.cotizacionesService.listado(
      consulta,
      req.user.userId,
      Number(req.user.rol) === PERFIL_PERSONAL_CLIENTE,
    );
  }

  //REN-02: TOTALES POR ESTATUS PARA LAS TARJETAS DE LA PANTALLA. VA ANTES DE @Get(':id')
  @Get('resumen-estatus')
  resumenEstatus(@Req() req) {
    return this.cotizacionesService.resumenEstatus(
      req.user.userId,
      Number(req.user.rol) === PERFIL_PERSONAL_CLIENTE,
    );
  }

  //LAS COTIZACIONES DEL USUARIO DEL TOKEN (NO EL DE LA URL, PARA QUE NADIE CONSULTE LAS DE OTRO USUARIO)
  @Get(':id')
  findAllId(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    _idUsuario: number,
    @Req() req,
  ) {
    return this.cotizacionesService.findAllId(req.user.userId);
  }

  //SEG-13: POST PARA ENVIAR EL CORREO. EL GET SE MANTIENE POR COMPATIBILIDAD
  @ValidarAccesoCliente({ tipo: 'cotizacion', param: 'id' })
  @Post('send-mail/:id') //MANDAR CORREO A CLIENTE CON LA COTIZACION EN PDF
  @HttpCode(HttpStatus.OK)
  sendMailPost(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    idCotizacion: number,
    @Req() req,
  ) {
    return this.sendMail(idCotizacion, req);
  }

  @ValidarAccesoCliente({ tipo: 'cotizacion', param: 'id' })
  @Get('send-mail/:id') //OBSOLETO: USAR POST send-mail/:id
  sendMail(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    idCotizacion: number,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.cotizacionesService.sendMail(idCotizacion, userId);
  }

  @ValidarAccesoCliente({ tipo: 'cotizacion', param: 'id' })
  @Get('download-pdf/:id') //DESCARGAR PDF DE COTIZACION
  async downloadPdf(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    idCotizacion: number,
    @Res() res: Response,
  ) {
    //SE CONVIERTE EN PDF
    const pdfBuffer = await this.cotizacionesService.downloadPdf(idCotizacion);

    const folio = await this.cotizacionesService.findOneName(idCotizacion);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename=cotizacion_${folio.folioCot}.pdf`,
      'Content-Length': pdfBuffer.length,
    });

    res.end(pdfBuffer);
  }

  @ValidarAccesoCliente({ tipo: 'cotizacion', param: 'id' })
  @Patch(':id') //EDITAR COTIZACION
  update(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Body() cotizacion: UpdateCotizacionesDto,
    @Req() req,
  ) {
    return this.cotizacionesService.update(id, cotizacion, req.user);
  }

  @ValidarAccesoCliente({ tipo: 'cotizacion', param: 'id' })
  @Delete(':id') //ELIMINAR COTIZACION
  remove(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.cotizacionesService.remove(id, userId);
  }
}
