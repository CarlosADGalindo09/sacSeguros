import { Controller, Get, Post, Body, Param, Delete, UseGuards, ParseIntPipe, HttpStatus, Req, Res, Query } from '@nestjs/common';
import { FacturasService } from './facturas.service';
import { CreateFacturasDto } from './dto/create-facturas.dto';
import { UpdateFacturasDto } from './dto/update-facturas.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { InicioFacturasSegurosDto } from './dto/inicio-factura-seguros.dto';
import { Response } from 'express';
import axios from 'axios';
import { CreateComplementoPagoDto } from './dto/create-complemento-pago.dto';
import { CancelFacturaDto } from './dto/cancel-factura.dto';
import { FacturaAbonoDto } from './dto/factura-abono.dto';

@UseGuards(JwtAuthGuard)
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

  @Get('solicitar-factura') //CREAMOS LA SOLICITUD PARA FACTURAR
  solicitarFactura(@Query('ids') ids: string | string[]) {
    const idsArray = Array.isArray(ids) ? ids : [ids];
    const idsNumber = idsArray.map(Number);

    return this.facturasService.solicitarFactura(idsNumber);
  }

  @Get('procesar-facturas-pue') //PONEMOS COMO PAGADAS LAS FACTURAS PUE
  procesarFacturasPue(@Query('ids') ids: string | string[],@Req() req) {
    const idsArray = Array.isArray(ids) ? ids : [ids];
    const idsNumber = idsArray.map(Number);

    const { userId }=req.user;

    return this.facturasService.procesarFacturasPue(idsNumber,userId);
  }

  @Get('facturas-complementos-pago')  //OBTENEMOS LAS FACTURAS QUE SE LES DARA PAGO EN ESE COMPLEMENTO
  facturasParaComplementosPago(@Query('ids') ids: string | string[]) {
    const idsArray = Array.isArray(ids) ? ids : [ids];
    const idsNumber = idsArray.map(Number);

    return this.facturasService.facturasParaComplementosPago(idsNumber);
  }

  @Get()
  findAll() {
    return this.facturasService.findAll();
  }

  @Get(':id') //OBTENEMOS LAS FACTURAS PARA ESE USUARIO
  findAllId(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idUsuario: number,) {
    return this.facturasService.findAllId(idUsuario);
  }

  @Get('detalles/:id') //FIJAMOS LA FACTURA
  facturaDetalles(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idFactura: number) {
    return this.facturasService.facturaDetalles(idFactura);
  }

  @Get('download-pdf/:id')  //DESCARGAMOS FACTURA EN PDF
  async downloadPdf(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idFactura: number,@Res() res: Response) {

    const facturaFound = await this.facturasService.findOneId(idFactura);

    //OBTENEMOS EL TOKEN DE SICOFI
    const tokenSicofi = await this.facturasService.loginSicofi()

    const pdfFactura={
      usuario:process.env.CORREO_SICOFI!,
      contrasena:process.env.PASSWORD_SICOFI!,
      UUID: facturaFound?.uuidF,
      Version: "4.0"
    }

    //OBTENER FACTURA PDF
    const responseSicofi = await axios.post(
      `${process.env.URL_SICOFI}/Comprobante33/PDF`,
      pdfFactura, // body
      {
        headers: {
          'Authorization':`Bearer ${tokenSicofi}`
        },
        responseType: 'json',
      },
    );

    const pdfBase64 = responseSicofi.data.pdfB64;

    const pdfBuffer = Buffer.from(pdfBase64, 'base64');

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${facturaFound?.uuidF}.pdf"`,
      'Content-Length': pdfBuffer.length,
    });

    res.end(pdfBuffer);

  }

  @Get('download-xml/:id')  //DESCARGAMOS FACTURA EN XML
  async downloadXml(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idFactura: number,@Res() res: Response) {

    const xmlText = await this.facturasService.findOneId(idFactura);

    const xml = xmlText?.xmlF ?? '';
    
    res.set({
      'Content-Type': 'application/xml; charset=utf-8',
      'Content-Disposition': `attachment; filename="${xmlText?.uuidF}.xml"`,
      'Content-Length': Buffer.byteLength(xml, 'utf8'),
    });

    res.end(xml);

  }

  @Get('fijar/:id') //FIJAMOS LA FACTURA
  fijarFactura(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idFactura: number) {
    return this.facturasService.fijarFactura(idFactura);
  }

  @Get('listar-facturas-solicitudes/:id') //LISTAMOS LAS FACTURAS
  facturasSolicitudes(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idFactura: number) {
    return this.facturasService.facturasSolicitudes(idFactura);
  }

  @Get('listar-pagos-facturas/:id') //LISTAMOS LAS FACTURAS
  pagosFacturas(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idFactura: number) {
    return this.facturasService.pagosFacturas(idFactura);
  }

  @Delete('eliminar/:id') //ELIMINAMOS UNA SOLICITUD DE FACTURA
  eliminarSolicitud(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.facturasService.eliminarSolicitud(id,userId);
  }
}
