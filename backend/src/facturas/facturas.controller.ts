import { Controller, Get, Post, Body, Param, Delete, UseGuards, ParseIntPipe, HttpStatus, Req, Res, Query, Patch, ForbiddenException } from '@nestjs/common';
import { FacturasService } from './facturas.service';
import { CreateFacturasDto } from './dto/create-facturas.dto';
import { UpdateFacturasDto } from './dto/update-facturas.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { AccesoClienteGuard, ValidarAccesoCliente } from 'src/auth/acceso-cliente.guard';
import { InicioFacturasSegurosDto } from './dto/inicio-factura-seguros.dto';
import { Response } from 'express';
import { CreateComplementoPagoDto } from './dto/create-complemento-pago.dto';
import { CancelFacturaDto } from './dto/cancel-factura.dto';
import { FacturaAbonoDto } from './dto/factura-abono.dto';
import { SolicitudLibreDto } from './dto/solicitud-libre.dto';

const PERFIL_CLIENTE = 3;

//CAPTURAR SOLICITUDES DE CONCEPTOS LIBRES ES SOLO PARA EL PERSONAL (NO PARA LOS USUARIOS DEL CLIENTE)
const validarPersonal = (req) => {
  if (Number(req.user?.rol) === PERFIL_CLIENTE) {
    throw new ForbiddenException('Tu perfil no puede capturar solicitudes de factura');
  }
};

//AccesoClienteGuard: LOS USUARIOS DEL CLIENTE (PERFIL 3) SOLO ACCEDEN A SUS PROPIOS DOCUMENTOS
@UseGuards(JwtAuthGuard, AccesoClienteGuard)
@Controller('facturas')
export class FacturasController {
  constructor(private readonly facturasService: FacturasService) {}

  @Post() //CREAMOS UNA FACTURA QUE FUE SOLICITUD EN MODULO FACTURA
  create(@Body() formFactura: CreateFacturasDto,@Req() req) {
    const { userId }=req.user;
    return this.facturasService.create(formFactura,userId);
  }

  @Post('seguros')  //CREAMOS UNA FACTURA DESDE EL MODULO DE SEGUROS
  createFacturaSeguros(@Body() dateIniciarFactura: InicioFacturasSegurosDto,@Req() req) {
    const { userId }=req.user;
    return this.facturasService.createFacturaSeguros(dateIniciarFactura,userId);
  }

  @Post('solicitud-libre') //SOLICITUD DE FACTURA CON CONCEPTOS CAPTURADOS (NO DE SEGUROS)
  crearSolicitudLibre(@Body() solicitud: SolicitudLibreDto, @Req() req) {
    validarPersonal(req);
    return this.facturasService.crearSolicitudLibre(solicitud, req.user.userId);
  }

  @Patch('solicitud-libre/:id') //EDITAR LA SOLICITUD MIENTRAS NO ESTE FACTURADA
  actualizarSolicitudLibre(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idFactura: number, @Body() solicitud: SolicitudLibreDto, @Req() req) {
    validarPersonal(req);
    return this.facturasService.actualizarSolicitudLibre(idFactura, solicitud, req.user.userId);
  }

  @ValidarAccesoCliente({ tipo: 'factura', param: 'id' })
  @Get('conceptos/:id') //CONCEPTOS DE UNA FACTURA LIBRE
  getConceptos(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idFactura: number) {
    return this.facturasService.getConceptos(idFactura);
  }

  @ValidarAccesoCliente({ tipo: 'factura', body: 'idFactura' })
  @Post('cancelar') //CANCELAMOS UNA FACTURA
  cancelarFactura(@Body() cancelarFactura: CancelFacturaDto,@Req() req) {
    const { userId }=req.user;
    return this.facturasService.cancelarFactura(cancelarFactura,userId);
  }

  @Post('complemento-pago')  //CREAMOS EL COMPLEMENTO DE PAGO FALTA MANDAR LOS ABONOS
  crearComplementoPago(@Body() facturaAbonos: FacturaAbonoDto[],@Req() req) {
    const { userId }=req.user;

    return this.facturasService.createComplementoPago(facturaAbonos,userId);
  }

  @ValidarAccesoCliente({ tipo: 'seguro', query: 'ids' })
  @Get('solicitar-factura') //CREAMOS LA SOLICITUD PARA FACTURAR
  solicitarFactura(@Query('ids') ids: string | string[]) {
    const idsArray = Array.isArray(ids) ? ids : [ids];
    const idsNumber = idsArray.map(Number);

    return this.facturasService.solicitarFactura(idsNumber);
  }

  @ValidarAccesoCliente({ tipo: 'factura', query: 'ids' })
  @Get('procesar-facturas-pue') //PONEMOS COMO PAGADAS LAS FACTURAS PUE
  procesarFacturasPue(@Query('ids') ids: string | string[],@Req() req) {
    const idsArray = Array.isArray(ids) ? ids : [ids];
    const idsNumber = idsArray.map(Number);

    const { userId }=req.user;

    return this.facturasService.procesarFacturasPue(idsNumber,userId);
  }

  @ValidarAccesoCliente({ tipo: 'factura', query: 'ids' })
  @Get('facturas-complementos-pago')  //OBTENEMOS LAS FACTURAS QUE SE LES DARA PAGO EN ESE COMPLEMENTO
  facturasParaComplementosPago(@Query('ids') ids: string | string[]) {
    const idsArray = Array.isArray(ids) ? ids : [ids];
    const idsNumber = idsArray.map(Number);

    return this.facturasService.facturasParaComplementosPago(idsNumber);
  }

  //AVISO AL INICIAR SESION DEL PERSONAL DEL CLIENTE: FACTURAS PENDIENTES DE PAGO DE SUS CLIENTES
  //VA ANTES DE @Get(':id') PARA QUE NO LA TOME COMO UN ID
  @Get('adeudos-cliente')
  adeudosCliente(@Req() req) {
    if (Number(req.user?.rol) !== PERFIL_CLIENTE) {
      throw new ForbiddenException('Solo disponible para el personal del cliente');
    }

    return this.facturasService.adeudosCliente(req.user.userId);
  }

  @Get()
  findAll() {
    return this.facturasService.findAll();
  }

  //OBTENEMOS LAS FACTURAS DEL USUARIO DEL TOKEN (NO EL DE LA URL, PARA QUE NADIE CONSULTE LAS DE OTRO USUARIO)
  @Get(':id')
  findAllId(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) _idUsuario: number, @Req() req) {
    return this.facturasService.findAllId(req.user.userId);
  }

  @ValidarAccesoCliente({ tipo: 'factura', param: 'id' })
  @Get('detalles/:id') //FIJAMOS LA FACTURA
  facturaDetalles(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idFactura: number) {
    return this.facturasService.facturaDetalles(idFactura);
  }

  @ValidarAccesoCliente({ tipo: 'factura', param: 'id' })
  @Get('download-pdf/:id')  //DESCARGAMOS FACTURA EN PDF
  async downloadPdf(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idFactura: number,@Res() res: Response) {
    const archivo = await this.facturasService.getPdfFactura(idFactura);
    this.enviarArchivo(res, archivo, 'application/pdf');
  }

  @ValidarAccesoCliente({ tipo: 'factura', param: 'id' })
  @Get('download-xml/:id')  //DESCARGAMOS FACTURA EN XML
  async downloadXml(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idFactura: number,@Res() res: Response) {
    const archivo = await this.facturasService.getXmlFactura(idFactura);
    this.enviarArchivo(res, archivo, 'application/xml; charset=utf-8');
  }

  @ValidarAccesoCliente({ tipo: 'factura', param: 'id' })
  @Get('download-zip/:id')  //DESCARGAMOS UN ZIP CON EL XML Y EL PDF DE LA FACTURA
  async downloadZip(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idFactura: number,@Res() res: Response) {
    const archivo = await this.facturasService.getZipFactura(idFactura);
    this.enviarArchivo(res, archivo, 'application/zip');
  }

  private enviarArchivo(res: Response, archivo: { nombre: string; buffer: Buffer }, contentType: string) {
    res.set({
      'Content-Type': contentType,
      'Content-Disposition': `attachment; filename="${archivo.nombre}"`,
      'Content-Length': archivo.buffer.length,
    });

    res.end(archivo.buffer);
  }

  @ValidarAccesoCliente({ tipo: 'factura', param: 'id' })
  @Get('fijar/:id') //FIJAMOS LA FACTURA
  fijarFactura(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idFactura: number) {
    return this.facturasService.fijarFactura(idFactura);
  }

  @ValidarAccesoCliente({ tipo: 'factura', param: 'id' })
  @Get('listar-facturas-solicitudes/:id') //LISTAMOS LAS FACTURAS
  facturasSolicitudes(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idFactura: number) {
    return this.facturasService.facturasSolicitudes(idFactura);
  }

  @ValidarAccesoCliente({ tipo: 'factura', param: 'id' })
  @Get('listar-pagos-facturas/:id') //LISTAMOS LAS FACTURAS
  pagosFacturas(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idFactura: number) {
    return this.facturasService.pagosFacturas(idFactura);
  }

  @ValidarAccesoCliente({ tipo: 'factura', param: 'id' })
  @Delete('eliminar/:id') //ELIMINAMOS UNA SOLICITUD DE FACTURA
  eliminarSolicitud(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.facturasService.eliminarSolicitud(id,userId);
  }
}
