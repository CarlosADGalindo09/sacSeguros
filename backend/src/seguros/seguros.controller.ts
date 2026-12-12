import { validarArreglo } from 'src/utils/validar-arreglo.pipe';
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
  HttpException,
  HttpCode,
  Query,
} from '@nestjs/common';
import { PERFIL_PERSONAL_CLIENTE } from 'src/perfiles/permisos.constants';
import { ConsultaSegurosDto } from 'src/api/paginacion';
import { SegurosService } from './seguros.service';
import { CreateSegurosDto } from './dto/create-seguros.dto';
import { UpdateSegurosDto } from './dto/update-seguros.dto';
import { UpdateDatosComplementariosDto } from './dto/update-datos-complementarios.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { SoloPersonalGuard } from 'src/auth/solo-personal.guard';
import {
  AccesoClienteGuard,
  ValidarAccesoCliente,
} from 'src/auth/acceso-cliente.guard';
import { ExcelSolicitudClienteService } from './utils/generar-excel-cliente.service';
import { Response } from 'express';
import { EnviarCertificadoDto } from './dto/enviar-certificado.dto';
import { UsuariosService } from 'src/usuarios/usuarios.service';
import { SendMailService } from './utils/send-certificado-mail.service';
import { SendSolicitudMailService } from './utils/send-solicitud-mail.service';
import { SearchRangoComisiones } from './dto/search-rango-comisiones.dto';
import { SaveCalculoDto } from './dto/save-calculo.dto';

//AL CAPTURAR UNA SOLICITUD, EL USUARIO DEL CLIENTE (PERFIL 3) SOLO PUEDE USAR SUS PROPIOS DATOS
const ACCESO_SOLICITUD = [
  { tipo: 'cliente', body: 'idClienteSeg' },
  { tipo: 'domicilio', body: 'idDomicilioClienteSeg' },
  { tipo: 'beneficiario', body: 'idBeneficiarioSeg' },
  { tipo: 'clienteBase', body: 'idClienteBaseSeg' },
] as const;

//AccesoClienteGuard: LOS USUARIOS DEL CLIENTE (PERFIL 3) SOLO ACCEDEN A SUS PROPIOS DOCUMENTOS
@UseGuards(JwtAuthGuard, AccesoClienteGuard)
@Controller('seguros')
export class SegurosController {
  constructor(
    private readonly segurosService: SegurosService,
    private readonly excelClienteService: ExcelSolicitudClienteService,
    private readonly usuariosService: UsuariosService,
    private readonly sendMailService: SendMailService,
    private readonly sendSolicitudMailService: SendSolicitudMailService,
  ) {}

  //REN-02: LISTADO PAGINADO (?page, pageSize, q, estatus, desde, hasta, tipo). VA ANTES DE @Get(':id')
  @Get('listado')
  listado(@Query() consulta: ConsultaSegurosDto, @Req() req) {
    return this.segurosService.listado(
      consulta,
      req.user.userId,
      Number(req.user.rol) === PERFIL_PERSONAL_CLIENTE,
    );
  }

  @UseGuards(SoloPersonalGuard)
  @Get() //OBTENEMOS TODOS LOS SEGUROS
  findAll() {
    return this.segurosService.findAll();
  }

  //OBTENEMOS MIS SEGUROS. SE USA EL USUARIO DEL TOKEN (NO EL DE LA URL) PARA QUE NADIE CONSULTE LOS DE OTRO USUARIO;
  //EL :id SE CONSERVA SOLO POR COMPATIBILIDAD CON EL FRONTEND
  @Get(':id')
  findAllMisSeguros(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    _idUsuario: number,
    @Req() req,
  ) {
    return this.segurosService.findAllMisSeguros(req.user.userId);
  }

  @ValidarAccesoCliente({ tipo: 'seguro', param: 'id' })
  @Get('detalles/:id') //OBTENEMOS LOS DATOS DEL SEGURO PARA FACTURAR
  findOne(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
  ) {
    return this.segurosService.findOne(id);
  }

  @Get('verify-guia-existe/:numGuia/:idSeguro') //VERIFICAMOS SI EL NUM CONTENEDOR EXISTE
  verifyGuiaExiste(
    @Param('numGuia') numGuia: string,
    @Param(
      'idSeguro',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    idSeguro: number,
  ) {
    return this.segurosService.verifyGuiaExiste(numGuia, idSeguro);
  }

  @Get('verify-contenedor-existe/:numContenedor/:idSeguro') //VERIFICAMOS SI EL NUM CONTENEDOR EXISTE
  findOneContenedor(
    @Param('numContenedor') numContenedor: string,
    @Param(
      'idSeguro',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    idSeguro: number,
  ) {
    return this.segurosService.findOneContenedor(numContenedor, idSeguro);
  }

  @ValidarAccesoCliente({ tipo: 'seguro', param: 'id' })
  @Get('excel/:id') //DESCARGAMOS EL FORMATO DE EXCEL CON LOS DATOS DE LA SOLICITUD
  async descargar(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Res() res: Response,
  ) {
    const seguroExcel = await this.segurosService.findOne(id);

    const buffer =
      await this.excelClienteService.generateClientExcel(seguroExcel);

    let nameFile;
    if (!seguroExcel.numOperacionSafelinkSeg) {
      nameFile = 'borrador_excel';
    } else {
      nameFile = `solicitud_${seguroExcel.numOperacionSafelinkSeg}`;
    }

    res.set({
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename=${nameFile}.xlsx`,
    });

    res.end(buffer);
  }

  //SEG-13: LAS ACCIONES QUE MODIFICAN DATOS SE HACEN CON PATCH/POST. EL GET SE MANTIENE POR COMPATIBILIDAD
  //HASTA CONFIRMAR QUE NINGUN CLIENTE LO USA (VER docs/auditoria/20_EJECUCION_FASE_4.md)
  @ValidarAccesoCliente({ tipo: 'seguro', param: 'id' })
  @Patch('fijar/:id') //FIJAMOS LA SOLICITUD
  fijarSeguroPatch(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    idSeguro: number,
  ) {
    return this.fijarSeguro(idSeguro);
  }

  @ValidarAccesoCliente({ tipo: 'seguro', param: 'id' })
  @Get('fijar/:id') //OBSOLETO: USAR PATCH fijar/:id
  fijarSeguro(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    idSeguro: number,
  ) {
    return this.segurosService.fijarSeguro(idSeguro);
  }

  @ValidarAccesoCliente({ tipo: 'seguro', param: 'id' })
  @Patch('monitoreo-satelital/:id') //AGREGAMOS O QUITAMOS EL MONITOREO SATELITAL
  monitoreoSatelitalPatch(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    idSeguro: number,
    @Req() req,
  ) {
    return this.monitoreoSatelital(idSeguro, req);
  }

  @ValidarAccesoCliente({ tipo: 'seguro', param: 'id' })
  @Get('monitoreo-satelital/:id') //OBSOLETO: USAR PATCH monitoreo-satelital/:id
  monitoreoSatelital(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    idSeguro: number,
    @Req() req,
  ) {
    //LOS USUARIOS DEL CLIENTE (PERFIL 3) NO PUEDEN AGREGAR NI QUITAR EL MONITOREO
    if (Number(req.user.rol) === 3) {
      throw new HttpException(
        'No tienes permiso para modificar el monitoreo satelital',
        HttpStatus.FORBIDDEN,
      );
    }
    return this.segurosService.monitoreoSatelital(idSeguro);
  }

  @UseGuards(SoloPersonalGuard)
  @Post('send-safelink/:id') //SE MANDAN LOS DATOS A SAFELINK PARA CERTIFICAR
  @HttpCode(HttpStatus.OK)
  sendSolicitudSafeLinkPost(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Req() req,
  ) {
    return this.sendSolicitudSafeLink(id, req);
  }

  @UseGuards(SoloPersonalGuard)
  @Get('send-safelink/:id') //OBSOLETO: USAR POST send-safelink/:id
  sendSolicitudSafeLink(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.segurosService.sendSolicitudSafeLink(id, userId);
  }

  @ValidarAccesoCliente({ tipo: 'seguro', param: 'id' })
  @Get('download-certificado-pdf/:id') //DESCARGAMOS EL CERTIFICADO EN PDF
  async downloadCertificadoPdf(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Req() req,
    @Res() res: Response,
  ) {
    const { userId } = req.user;

    const seguroFound = await this.segurosService.findOne(id);

    if (!seguroFound) {
      throw new HttpException('El seguro no existe', HttpStatus.NOT_FOUND);
    }

    const pdfBuffer = await this.segurosService.downloadCertificadoPdf(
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

  @ValidarAccesoCliente(...ACCESO_SOLICITUD)
  @Post('carga') //CREAMOS EL SEGURO DE CARGA
  async createCarga(@Body() seguro: CreateSegurosDto, @Req() req) {
    const { userId } = req.user;

    const seguroFound = await this.segurosService.createCarga(seguro, userId);

    await this.sendSolicitudMailService.sendSolicitudMail(seguroFound);

    return seguroFound;
  }

  @ValidarAccesoCliente(...ACCESO_SOLICITUD)
  @Post('contenedor') //CREAMOS EL SEGURO DE CONTENEDOR
  async createContenedor(
    @Body(validarArreglo(CreateSegurosDto)) seguros: CreateSegurosDto[],
    @Req() req,
  ) {
    const { userId } = req.user;

    const response = await this.segurosService.createContenedor(
      seguros,
      userId,
    );

    return response;
  }

  @ValidarAccesoCliente({ tipo: 'seguro', body: 'idSeguro' })
  @Post('send-certificado-email') //MANDAMOS EL CERTIFICADO POR MAIL AL CLIENTE
  async sendCertificadoEmail(
    @Body() { emails, idSeguro }: EnviarCertificadoDto,
    @Req() req,
  ) {
    const { userId } = req.user;

    //SIEMPRE CON COPIA AL PERSONAL DE SAC; SIN REPETIDOS NI VACIOS
    const correos = [
      ...new Set(
        [...emails, process.env.EMAIL_PERSONAL_SAC].filter(
          (correo): correo is string => !!correo,
        ),
      ),
    ];

    const seguroFound = await this.segurosService.findOne(Number(idSeguro));

    const pdfBuffer = await this.segurosService.downloadCertificadoPdf(
      seguroFound.idSeguroSafelinkSeg,
      userId,
    );

    const filename = `${seguroFound.numOperacionSafelinkSeg}.pdf`;
    const content = Buffer.from(pdfBuffer);

    /* const archivo = {
      filename,
      content,
    }; */

    return await this.sendMailService.sendPdfMail(
      correos,
      pdfBuffer,
      filename,
      seguroFound,
    );
  }

  @UseGuards(SoloPersonalGuard)
  @Patch(':id') //SE EDITA UN SEGURO
  update(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Body() seguro: UpdateSegurosDto,
    @Req() req,
  ) {
    const { userId } = req.user;

    return this.segurosService.update(id, seguro, userId);
  }

  @UseGuards(SoloPersonalGuard)
  @Patch('datos-complementarios/:id') //CORRIGE LOS DATOS QUE NO AFECTAN LA POLIZA NI EL CALCULO (SE PERMITE AUN CERTIFICADO)
  updateDatosComplementarios(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Body() datos: UpdateDatosComplementariosDto,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.segurosService.updateDatosComplementarios(id, datos, userId);
  }

  @UseGuards(SoloPersonalGuard)
  @Patch('certificar/:id') //SE CERTIFICA UNA SOLICITUD YA MANDADA COMO DRAFT A SAFELINK
  certificarSafeLink(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Body() seguro: UpdateSegurosDto,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.segurosService.certificarSafeLink(id, seguro, userId);
  }

  @UseGuards(SoloPersonalGuard)
  @Patch('save-calculos/:id')
  saveCalculoCostos(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Body() seguro: SaveCalculoDto,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.segurosService.saveCalculoCostos(id, seguro, userId);
  }

  @UseGuards(SoloPersonalGuard)
  @Delete(':id') //SE ELIMINA LA SOLICITUD DE SEGURO INICIO
  remove(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.segurosService.remove(id, userId);
  }
}
