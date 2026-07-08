import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, ParseIntPipe, HttpStatus, Res, UseInterceptors, UploadedFile } from '@nestjs/common';
import { SegurosService } from './seguros.service';
import { CreateSegurosDto } from './dto/create-seguros.dto';
import { UpdateSegurosDto } from './dto/update-seguros.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { ExcelSolicitudClienteService } from './utils/generar-excel-cliente.service';
import { Response } from 'express';
import { UsuariosService } from 'src/usuarios/usuarios.service';
import { SendMailService } from './utils/send-certificado-mail.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { SendSolicitudMailService } from './utils/send-solicitud-mail.service';
import { SearchRangoComisiones } from './dto/search-rango-comisiones.dto';

@UseGuards(JwtAuthGuard)
@Controller('seguros')
export class SegurosController {
  constructor(private readonly segurosService: SegurosService,private readonly excelClienteService: ExcelSolicitudClienteService,private readonly usuariosService: UsuariosService,private readonly sendMailService: SendMailService,private readonly sendSolicitudMailService: SendSolicitudMailService) {}

  @Post()
  async create(@Body() seguro: CreateSegurosDto,@Req() req) {
    const { userId }=req.user;
    
    const seguroFound = await this.segurosService.create(seguro,userId);

    await this.sendSolicitudMailService.sendSolicitudMail(seguroFound);

    return seguroFound
  }

  @Get() //TODOS LOS SEGUROS
  findAll() {
    return this.segurosService.findAll();
  }

  @Get(':id') //MIS SEGUROS
  findAllMisSeguros(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idUsuario: number) {
    return this.segurosService.findAllMisSeguros(idUsuario);
  }

  @Get('detalles/:id') //MOSTRAR DETALLES DEL SEGURO
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.segurosService.findOne(id);
  }

  @Get('verify-contenedor/:numContenedor') //VERIFICAMOS SI EL NUM CONTENEDOR EXISTE
  findOneContenedor(@Param('numContenedor') numContenedor: string) {
    return this.segurosService.findOneContenedor(numContenedor);
  }

  @Get('excel/:id')
  async descargar(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Res() res: Response) {

    const seguroExcel = await this.segurosService.findOne(id);
    
    const buffer = await this.excelClienteService.generateClientExcel(seguroExcel);

    let nameFile
    if(!seguroExcel.numOperacionSafeLinkSeg){
      nameFile='borrador_excel'
    }else{
      nameFile=`solicitud_${seguroExcel.numOperacionSafeLinkSeg}`
    }

    res.set({
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition':
        `attachment; filename=${nameFile}.xlsx`,
    });

    res.end(buffer);
  }

  @Get('send-mail/:id') //PENDIENTE
  async sendExcelMail(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idSeguro: number) {

    const seguro = await this.segurosService.findOne(idSeguro)

    const correosEmpleados = await this.usuariosService.findAllEmail()

    const emails = correosEmpleados.map(item => item.correoU);

    emails.push(seguro.correoC); 

    const bufferExcel = await this.excelClienteService.generateClientExcel(seguro)

    return await this.sendMailService.sendPdfMail(emails,bufferExcel,seguro.idTipoSolicitudSeg);
  }

  @Post('send-certificado-email')
  @UseInterceptors(FileInterceptor('file'))
  async sendCertificadoEmail(
    @UploadedFile() file: Express.Multer.File,
    @Body('emails') emails: string,
    @Body('idSeguro') idSeguro: string,
  ) {
    const correos: string[] = JSON.parse(emails);

    correos.push(String(process.env.EMAIL_PERSONAL_SAC)); 

    const seguro = await this.segurosService.findOne(Number(idSeguro))

    return await this.sendMailService.sendPdfMail(correos,file,seguro.idTipoSolicitudSeg);

  }

  @Post('search-rango-comisiones')
  async searchRangoComisiones(@Body() filter: SearchRangoComisiones) {
    return await this.segurosService.searchRangoComisiones(filter);
  }

  @Get('fijar/:id')
  fijarSeguro(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idSeguro: number) {
    return this.segurosService.fijarSeguro(idSeguro);
  }

  @Patch(':id')
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() seguro: UpdateSegurosDto,@Req() req) {
    const { userId }=req.user;
    return this.segurosService.update(id, seguro,userId);
  }

  @Patch('certificado/:id')
  addSolicitudCertificado(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() seguro: UpdateSegurosDto,@Req() req) {
    const { userId }=req.user;
    return this.segurosService.addSolicitudCertificado(id, seguro,userId);
  }

  @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.segurosService.remove(id,userId);
  }

}
