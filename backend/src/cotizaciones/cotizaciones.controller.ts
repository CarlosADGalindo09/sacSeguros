import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, ParseIntPipe, HttpStatus, Res } from '@nestjs/common';
import { CotizacionesService } from './cotizaciones.service';
import { CreateCotizacionesDto } from './dto/create-cotizaciones.dto';
import { UpdateCotizacionesDto } from './dto/update-cotizaciones.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { AccesoClienteGuard, ValidarAccesoCliente } from 'src/auth/acceso-cliente.guard';
import { Response } from 'express';

//AccesoClienteGuard: LOS USUARIOS DEL CLIENTE (PERFIL 3) SOLO ACCEDEN A SUS PROPIOS DOCUMENTOS
@UseGuards(JwtAuthGuard, AccesoClienteGuard)
@Controller('cotizaciones')
export class CotizacionesController {
  constructor(private readonly cotizacionesService: CotizacionesService) {}

  @Post()
  create(@Body() cotizacion: CreateCotizacionesDto,@Req() req) {
    return this.cotizacionesService.create(cotizacion,req.user);
  }

  //CATALOGO PARA EL COMBO DE AGENTE ASOCIADO (VA ANTES DE ':id' PARA QUE NO LO ATRAPE ESA RUTA)
  @Get('agentes')
  findAgentes(@Req() req) {
    return this.cotizacionesService.findAgentes(req.user);
  }

  @Get()  //TODAS LAS COTIZACIONES
  findAll() {
    return this.cotizacionesService.findAll();
  }

  @Get('activas-mercancia') //LAS ACTIVAS PARA UTILIZAR EN CALCULO DE SEGURO EN MERCANCIAS
  findAllActivasMercancia() {
    return this.cotizacionesService.findAllActivasMercancia();
  }

  @Get('activas-contenedor') //LAS ACTIVAS PARA UTILIZAR EN CALCULO DE SEGURO EN CONTENEDOR
  findAllActivasContenedor() {
    return this.cotizacionesService.findAllActivasContenedor();
  }

  //LAS COTIZACIONES DEL USUARIO DEL TOKEN (NO EL DE LA URL, PARA QUE NADIE CONSULTE LAS DE OTRO USUARIO)
  @Get(':id')
  findAllId(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) _idUsuario: number, @Req() req) {
    return this.cotizacionesService.findAllId(req.user.userId);
  }

  @ValidarAccesoCliente({ tipo: 'cotizacion', param: 'id' })
  @Get('send-mail/:id') //MANDAR CORREO A CLIENTE CON LA COTIZACION EN PDF
  sendMail(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idCotizacion: number,@Req() req) {
    const { userId }=req.user;
    return this.cotizacionesService.sendMail(idCotizacion,userId);
  }

  @ValidarAccesoCliente({ tipo: 'cotizacion', param: 'id' })
  @Get('download-pdf/:id')  //DESCARGAR PDF DE COTIZACION
  async downloadPdf(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idCotizacion: number,@Res() res: Response) {

    //SE CONVIERTE EN PDF
    const pdfBuffer = await this.cotizacionesService.downloadPdf(idCotizacion);

    const folio = await this.cotizacionesService.findOneName(idCotizacion)
    
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition':
        `attachment; filename=cotizacion_${folio.folioCot}.pdf`,
      'Content-Length': pdfBuffer.length,
    });

    res.end(pdfBuffer);

  }

  @ValidarAccesoCliente({ tipo: 'cotizacion', param: 'id' })
  @Patch(':id') //EDITAR COTIZACION
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() cotizacion: UpdateCotizacionesDto,@Req() req) {
    return this.cotizacionesService.update(id, cotizacion,req.user);
  }

  @ValidarAccesoCliente({ tipo: 'cotizacion', param: 'id' })
  @Delete(':id')  //ELIMINAR COTIZACION
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.cotizacionesService.remove(id,userId);
  }
}
