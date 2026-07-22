import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe, HttpStatus, Req, Res, Query } from '@nestjs/common';
import { FacturasService } from './facturas.service';
import { CreateFacturasDto } from './dto/create-facturas.dto';
import { UpdateFacturasDto } from './dto/update-facturas.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { InicioFacturasSegurosDto } from './dto/inicio-factura-seguros.dto';
import { Response } from 'express';
import axios from 'axios';
import { CreateComplementoPagoDto } from './dto/create-complemento-pago.dto';

@UseGuards(JwtAuthGuard)
@Controller('facturas')
export class FacturasController {
  constructor(private readonly facturasService: FacturasService) {}

  @Post()
  create(@Body() formFactura: CreateFacturasDto,@Req() req) {
    const { userId }=req.user;
    return this.facturasService.create(formFactura,userId);
  }

  @Post('seguros')
  createFacturaSeguros(@Body() dateIniciarFactura: InicioFacturasSegurosDto,@Req() req) {
    const { userId }=req.user;
    return this.facturasService.createFacturaSeguros(dateIniciarFactura,userId);
  }

  @Get('complemento-pago')
  crearComplementoPago(@Query('ids') ids: string | string[],@Req() req) {
    const idsArray = Array.isArray(ids) ? ids : [ids];
    const idsNumber = idsArray.map(Number);

    const { userId }=req.user;

    return this.facturasService.createComplementoPago(idsNumber,userId);
  }

  @Get()
  findAll() {
    return this.facturasService.findAll();
  }

  @Get('download-pdf/:id')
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

  @Get('download-xml/:id')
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

  @Get('fijar/:id')
  fijarFactura(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idFactura: number) {
    return this.facturasService.fijarFactura(idFactura);
  }

  @Get('solicitar-factura')
  solicitarFactura(@Query('ids') ids: string | string[]) {
    const idsArray = Array.isArray(ids) ? ids : [ids];
    const idsNumber = idsArray.map(Number);

    return this.facturasService.solicitarFactura(idsNumber);
  }

  @Get('procesar-facturas-pue')
  procesarFacturasPue(@Query('ids') ids: string | string[]) {
    const idsArray = Array.isArray(ids) ? ids : [ids];
    const idsNumber = idsArray.map(Number);

    return this.facturasService.procesarFacturasPue(idsNumber);
  }

  @Get('listar-facturas-solicitudes/:id')
  facturasSolicitudes(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idFactura: number) {
    return this.facturasService.facturasSolicitudes(idFactura);
  }

  @Delete('eliminar/:id')
  eliminarSolicitud(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.facturasService.eliminarSolicitud(id,userId);
  }

  @Delete('cancelar/:id')
  cancelarFactura(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.facturasService.cancelarFactura(id,userId);
  }
}
