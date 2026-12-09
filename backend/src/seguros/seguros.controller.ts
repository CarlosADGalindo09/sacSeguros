import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, ParseIntPipe, HttpStatus, Res, HttpException } from '@nestjs/common';
import { SegurosService } from './seguros.service';
import { CreateSegurosDto } from './dto/create-seguros.dto';
import { UpdateSegurosDto } from './dto/update-seguros.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { AccesoClienteGuard, ValidarAccesoCliente } from 'src/auth/acceso-cliente.guard';
import { ExcelSolicitudClienteService } from './utils/generar-excel-cliente.service';
import { Response } from 'express';
import { EnviarCertificadoDto } from './dto/enviar-certificado.dto';
import { UsuariosService } from 'src/usuarios/usuarios.service';
import { SendMailService } from './utils/send-certificado-mail.service';
import { SendSolicitudMailService } from './utils/send-solicitud-mail.service';
import { SearchRangoComisiones } from './dto/search-rango-comisiones.dto';
import { SaveCalculoDto } from './dto/save-calculo.dto';

//AccesoClienteGuard: LOS USUARIOS DEL CLIENTE (PERFIL 3) SOLO ACCEDEN A SUS PROPIOS DOCUMENTOS
@UseGuards(JwtAuthGuard, AccesoClienteGuard)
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

  //OBTENEMOS MIS SEGUROS. SE USA EL USUARIO DEL TOKEN (NO EL DE LA URL) PARA QUE NADIE CONSULTE LOS DE OTRO USUARIO;
  //EL :id SE CONSERVA SOLO POR COMPATIBILIDAD CON EL FRONTEND
  @Get(':id')
  findAllMisSeguros(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) _idUsuario: number, @Req() req) {
    return this.segurosService.findAllMisSeguros(req.user.userId);
  }

  @ValidarAccesoCliente({ tipo: 'seguro', param: 'id' })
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

  @ValidarAccesoCliente({ tipo: 'seguro', param: 'id' })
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

  @ValidarAccesoCliente({ tipo: 'seguro', param: 'id' })
  @Get('fijar/:id') //FIJAMOS LA SOLICITUD
  fijarSeguro(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idSeguro: number) {
    return this.segurosService.fijarSeguro(idSeguro);
  }

  @ValidarAccesoCliente({ tipo: 'seguro', param: 'id' })
  @Get('monitoreo-satelital/:id') //AGREGAMOS EL MONITOREO SATELITAL
  monitoreoSatelital(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idSeguro: number, @Req() req) {
    //LOS USUARIOS DEL CLIENTE (PERFIL 3) NO PUEDEN AGREGAR NI QUITAR EL MONITOREO
    if (Number(req.user.rol) === 3) {
      throw new HttpException('No tienes permiso para modificar el monitoreo satelital', HttpStatus.FORBIDDEN);
    }
    return this.segurosService.monitoreoSatelital(idSeguro);
  }

  @ValidarAccesoCliente({ tipo: 'seguro', param: 'id' })
  @Get('send-safelink/:id') //SE MANDAN LOS DATOS A SAFELINK PARA CERTIFICAR
  sendSolicitudSafeLink(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Req() req) {
    const { userId } = req.user;
    return this.segurosService.sendSolicitudSafeLink(id, userId);
  }

  @ValidarAccesoCliente({ tipo: 'seguro', param: 'id' })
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

    await this.sendSolicitudMailService.sendSolicitudMail(seguroFound);

    return seguroFound
  }

  @Post('contenedor') //CREAMOS EL SEGURO DE CONTENEDOR
  async createContenedor(@Body() seguros: CreateSegurosDto[], @Req() req) {
    const { userId } = req.user;

    const response = await this.segurosService.createContenedor(seguros, userId);

    return response;
  }

  @ValidarAccesoCliente({ tipo: 'seguro', body: 'idSeguro' })
  @Post('send-certificado-email') //MANDAMOS EL CERTIFICADO POR MAIL AL CLIENTE
  async sendCertificadoEmail(
    @Body() { emails, idSeguro }: EnviarCertificadoDto,
    @Req() req
  ) {
    const { userId } = req.user;

    //SIEMPRE CON COPIA AL PERSONAL DE SAC; SIN REPETIDOS NI VACIOS
    const correos = [...new Set([...emails, process.env.EMAIL_PERSONAL_SAC].filter((correo): correo is string => !!correo))];

    const seguroFound = await this.segurosService.findOne(Number(idSeguro))

    const pdfBuffer = await this.segurosService.downloadCertificadoPdf(seguroFound.idSeguroSafelinkSeg, userId)

    const filename = `${seguroFound.numOperacionSafelinkSeg}.pdf`;
    const content = Buffer.from(pdfBuffer);

    /* const archivo = {
      filename,
      content,
    }; */

    return await this.sendMailService.sendPdfMail(correos,pdfBuffer, filename, seguroFound);

  }

  @ValidarAccesoCliente({ tipo: 'seguro', param: 'id' })
  @Patch(':id') //SE EDITA UN SEGURO
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() seguro: UpdateSegurosDto, @Req() req) {
    const { userId } = req.user;

    return this.segurosService.update(id, seguro, userId);
  }

  @ValidarAccesoCliente({ tipo: 'seguro', param: 'id' })
  @Patch('certificar/:id') //SE CERTIFICA UNA SOLICITUD YA MANDADA COMO DRAFT A SAFELINK
  certificarSafeLink(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() seguro: UpdateSegurosDto, @Req() req) {
    const { userId } = req.user;
    return this.segurosService.certificarSafeLink(id, seguro, userId);
  }

  @ValidarAccesoCliente({ tipo: 'seguro', param: 'id' })
  @Patch('save-calculos/:id')
  saveCalculoCostos(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() seguro: SaveCalculoDto, @Req() req) {
    const { userId } = req.user;
    return this.segurosService.saveCalculoCostos(id, seguro, userId);
  }

  @ValidarAccesoCliente({ tipo: 'seguro', param: 'id' })
  @Delete(':id')//SE ELIMINA LA SOLICITUD DE SEGURO INICIO
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Req() req) {
    const { userId } = req.user;
    return this.segurosService.remove(id, userId);
  }

}
