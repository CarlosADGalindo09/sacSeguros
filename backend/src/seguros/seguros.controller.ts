import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, ParseIntPipe, HttpStatus, Res, HttpException } from '@nestjs/common';
import { SegurosService } from './seguros.service';
import { CreateSegurosDto } from './dto/create-seguros.dto';
import { UpdateSegurosDto } from './dto/update-seguros.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { ExcelSolicitudClienteService } from './utils/generar-excel-cliente.service';
import { Response } from 'express';
import { UsuariosService } from 'src/usuarios/usuarios.service';
import { SendMailService } from './utils/send-certificado-mail.service';
import { SendSolicitudMailService } from './utils/send-solicitud-mail.service';
import { SearchRangoComisiones } from './dto/search-rango-comisiones.dto';
import { SaveCalculoDto } from './dto/save-calculo.dto';

@UseGuards(JwtAuthGuard)
@Controller('seguros')
export class SegurosController {
  
  constructor(
    private readonly segurosService: SegurosService, 
    private readonly excelClienteService: ExcelSolicitudClienteService, 
    private readonly usuariosService: UsuariosService, 
    private readonly sendMailService: SendMailService, 
    private readonly sendSolicitudMailService: SendSolicitudMailService
  ) { }

  @Get() //OBTENEMOS TODOS LOS SEGUROS
  findAll() {
    return this.segurosService.findAll();
  }

  @Get(':id') //OBTENEMOS MIS SEGUROS
  findAllMisSeguros(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idUsuario: number) {
    return this.segurosService.findAllMisSeguros(idUsuario);
  }

  @Get('detalles/:id') //OBTENEMOS LOS DATOS DEL SEGURO PARA FACTURAR
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.segurosService.findOne(id);
  }

  @Get('verify-guia-existe/:numGuia/:idSeguro') //VERIFICAMOS SI EL NUM CONTENEDOR EXISTE
  verifyGuiaExiste(@Param('numGuia') numGuia: string,@Param('idSeguro', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idSeguro: number) {
    return this.segurosService.verifyGuiaExiste(numGuia,idSeguro);
  }

  @Get('verify-contenedor-existe/:numContenedor/:idSeguro') //VERIFICAMOS SI EL NUM CONTENEDOR EXISTE
  findOneContenedor(@Param('numContenedor') numContenedor: string,@Param('idSeguro', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idSeguro: number) {
    return this.segurosService.findOneContenedor(numContenedor,idSeguro);
  }

  @Get('excel/:id') //DESCARGAMOS EL FORMATO DE EXCEL CON LOS DATOS DE LA SOLICITUD
  async descargar(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Res() res: Response) {

    const seguroExcel = await this.segurosService.findOne(id);

    const buffer = await this.excelClienteService.generateClientExcel(seguroExcel);

    let nameFile
    if (!seguroExcel.numOperacionSafelinkSeg) {
      nameFile = 'borrador_excel'
    } else {
      nameFile = `solicitud_${seguroExcel.numOperacionSafelinkSeg}`
    }

    res.set({
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition':
        `attachment; filename=${nameFile}.xlsx`,
    });

    res.end(buffer);
  }

  @Get('fijar/:id') //FIJAMOS LA SOLICITUD
  fijarSeguro(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idSeguro: number) {
    return this.segurosService.fijarSeguro(idSeguro);
  }

  @Get('send-safelink/:id') //SE MANDAN LOS DATOS A SAFELINK PARA CERTIFICAR
  sendSolicitudSafeLink(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Req() req) {
    const { userId } = req.user;
    return this.segurosService.sendSolicitudSafeLink(id, userId);
  }

  @Get('download-certificado-pdf/:id')//DESCARGAMOS EL CERTIFICADO EN PDF
  async downloadCertificadoPdf(
    @Param('id', new ParseIntPipe({errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE}),) id: number,
    @Req() req,
    @Res() res: Response,
  ) {
    const { userId } = req.user;

    const seguroFound = await this.segurosService.findOne(id);

    if (!seguroFound) {
      throw new HttpException(
        'El seguro no existe',
        HttpStatus.NOT_FOUND,
      );
    }

    const pdfBuffer =
      await this.segurosService.downloadCertificadoPdf(
        seguroFound.idSeguroSafelinkSeg,
        userId,
      );

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${seguroFound.numOperacionSafelinkSeg}.pdf"`,
      'Content-Length': pdfBuffer.length,
    });

    return res.end(pdfBuffer);
  }

  //PENDIENTE ES PARA MANDAR EL FORMATO DE EXCEL CON LOS DATOS CAPTURADOS AL CLIENTE
  /* @Get('send-mail/:id') 
  async sendExcelMail(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idSeguro: number) {

    const seguro = await this.segurosService.findOne(idSeguro)

    const correosEmpleados = await this.usuariosService.findAllEmail()

    const emails = correosEmpleados.map(item => item.correoU);

    emails.push(seguro.correoC);

    const bufferExcel = await this.excelClienteService.generateClientExcel(seguro)

    return await this.sendMailService.sendPdfMail(emails, bufferExcel, seguro.idTipoSolicitudSeg);
  } */

  @Post('carga') //CREAMOS EL SEGURO DE CARGA
  async createCarga(@Body() seguro: CreateSegurosDto, @Req() req) {
    const { userId } = req.user;

    const seguroFound = await this.segurosService.createCarga(seguro, userId);

    //await this.sendSolicitudMailService.sendSolicitudMail(seguroFound);

    return seguroFound
  }

  @Post('contenedor') //CREAMOS EL SEGURO DE CONTENEDOR
  async createContenedor(@Body() seguros: CreateSegurosDto[], @Req() req) {
    const { userId } = req.user;

    const response = await this.segurosService.createContenedor(seguros, userId);

    return response;
  }

  @Post('send-certificado-email') //MANDAMOS EL CERTIFICADO POR MAIL AL CLIENTE
  async sendCertificadoEmail(
    @Body('emails') emails: string[],
    @Body('idSeguro') idSeguro: string,
    @Req() req
  ) {
    const { userId } = req.user;

    const correos = [...emails];
    correos.push(String(process.env.EMAIL_PERSONAL_SAC));

    console.log(correos)

    const seguroFound = await this.segurosService.findOne(Number(idSeguro))

    const pdfBuffer = await this.segurosService.downloadCertificadoPdf(seguroFound.idSeguroSafelinkSeg, userId)

    const filename = `${seguroFound.numOperacionSafelinkSeg}.pdf`;
    const content = Buffer.from(pdfBuffer);

    const archivo = {
      filename,
      content,
    };

    return await this.sendMailService.sendPdfMail(correos,pdfBuffer, filename, seguroFound.idTipoSolicitudSeg);

  }

  @Post('search-rango-comisiones')  //BUSCAR LOS RANGOS DE COMISIONES PARA NO SE HA HECHO
  async searchRangoComisiones(@Body() filter: SearchRangoComisiones) {
    return await this.segurosService.searchRangoComisiones(filter);
  }

  @Patch(':id') //SE EDITA UN SEGURO
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() seguro: UpdateSegurosDto, @Req() req) {
    const { userId } = req.user;

    return this.segurosService.update(id, seguro, userId);
  }

  @Patch('certificar/:id') //SE CERTIFICA UNA SOLICITUD YA MANDADA COMO DRAFT A SAFELINK
  certificarSafeLink(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() seguro: UpdateSegurosDto, @Req() req) {
    const { userId } = req.user;
    return this.segurosService.certificarSafeLink(id, seguro, userId);
  }

  @Patch('save-calculos/:id')
  saveCalculoCostos(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() seguro: SaveCalculoDto, @Req() req) {
    const { userId } = req.user;
    return this.segurosService.saveCalculoCostos(id, seguro, userId);
  }

  @Delete(':id')//SE ELIMINA LA SOLICITUD DE SEGURO INICIO
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Req() req) {
    const { userId } = req.user;
    return this.segurosService.remove(id, userId);
  }

}
