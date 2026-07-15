import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe, HttpStatus, Req, Res } from '@nestjs/common';
import { FacturasService } from './facturas.service';
import { CreateFacturasDto } from './dto/create-facturas.dto';
import { UpdateFacturasDto } from './dto/update-facturas.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { InicioFacturasDto } from './dto/inicio-factura.dto';
import { Response } from 'express';
import axios from 'axios';

@UseGuards(JwtAuthGuard)
@Controller('facturas')
export class FacturasController {
  constructor(private readonly facturasService: FacturasService) {}

  @Post()
  create(@Body() dateIniciarFactura: InicioFacturasDto,@Req() req) {
    const { userId }=req.user;
    return this.facturasService.create(dateIniciarFactura,userId);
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

  @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.facturasService.remove(id,userId);
  }
}
