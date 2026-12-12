import { validarArreglo } from 'src/utils/validar-arreglo.pipe';
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
  HttpStatus,
  Req,
  Res,
  Query,
  Patch,
  ForbiddenException,
  HttpCode,
} from '@nestjs/common';
import { PERFIL_PERSONAL_CLIENTE } from 'src/perfiles/permisos.constants';
import { ConsultaFacturasDto } from 'src/api/paginacion';
import { FacturasService } from './facturas.service';
import { CreateFacturasDto } from './dto/create-facturas.dto';
import { UpdateFacturasDto } from './dto/update-facturas.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { SoloPersonalGuard } from 'src/auth/solo-personal.guard';
import {
  AccesoClienteGuard,
  ValidarAccesoCliente,
} from 'src/auth/acceso-cliente.guard';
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
    throw new ForbiddenException(
      'Tu perfil no puede capturar solicitudes de factura',
    );
  }
};

//AccesoClienteGuard: LOS USUARIOS DEL CLIENTE (PERFIL 3) SOLO ACCEDEN A SUS PROPIOS DOCUMENTOS
@UseGuards(JwtAuthGuard, AccesoClienteGuard)
@Controller('facturas')
export class FacturasController {
  constructor(private readonly facturasService: FacturasService) {}

  @UseGuards(SoloPersonalGuard)
  @Post() //CREAMOS UNA FACTURA QUE FUE SOLICITUD EN MODULO FACTURA
  create(@Body() formFactura: CreateFacturasDto, @Req() req) {
    const { userId } = req.user;
    return this.facturasService.create(formFactura, userId);
  }

  @UseGuards(SoloPersonalGuard)
  @Post('seguros') //CREAMOS UNA FACTURA DESDE EL MODULO DE SEGUROS
  createFacturaSeguros(
    @Body() dateIniciarFactura: InicioFacturasSegurosDto,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.facturasService.createFacturaSeguros(
      dateIniciarFactura,
      userId,
    );
  }

  @Post('solicitud-libre') //SOLICITUD DE FACTURA CON CONCEPTOS CAPTURADOS (NO DE SEGUROS)
  crearSolicitudLibre(@Body() solicitud: SolicitudLibreDto, @Req() req) {
    validarPersonal(req);
    return this.facturasService.crearSolicitudLibre(solicitud, req.user.userId);
  }

  @Patch('solicitud-libre/:id') //EDITAR LA SOLICITUD MIENTRAS NO ESTE FACTURADA
  actualizarSolicitudLibre(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    idFactura: number,
    @Body() solicitud: SolicitudLibreDto,
    @Req() req,
  ) {
    validarPersonal(req);
    return this.facturasService.actualizarSolicitudLibre(
      idFactura,
      solicitud,
      req.user.userId,
    );
  }

  @ValidarAccesoCliente({ tipo: 'factura', param: 'id' })
  @Get('conceptos/:id') //CONCEPTOS DE UNA FACTURA LIBRE
  getConceptos(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    idFactura: number,
  ) {
    return this.facturasService.getConceptos(idFactura);
  }

  @UseGuards(SoloPersonalGuard)
  @Post('cancelar') //CANCELAMOS UNA FACTURA
  cancelarFactura(@Body() cancelarFactura: CancelFacturaDto, @Req() req) {
    const { userId } = req.user;
    return this.facturasService.cancelarFactura(cancelarFactura, userId);
  }

  @UseGuards(SoloPersonalGuard)
  @Post('complemento-pago') //CREAMOS EL COMPLEMENTO DE PAGO FALTA MANDAR LOS ABONOS
  crearComplementoPago(
    @Body(validarArreglo(FacturaAbonoDto)) facturaAbonos: FacturaAbonoDto[],
    @Req() req,
  ) {
    const { userId } = req.user;

    return this.facturasService.createComplementoPago(facturaAbonos, userId);
  }

  //POR AHORA SOLO EL PERSONAL SOLICITA FACTURAS. PARA PERMITIRLO AL PERFIL 3 BASTA CON QUITAR SoloPersonalGuard:
  //ValidarAccesoCliente YA LIMITA LA SOLICITUD A SUS PROPIOS SEGUROS
  //SEG-13: POST PARA LAS ACCIONES QUE MODIFICAN DATOS. EL GET SE MANTIENE POR COMPATIBILIDAD
  @UseGuards(SoloPersonalGuard)
  @ValidarAccesoCliente({ tipo: 'seguro', query: 'ids' })
  @Post('solicitar-factura') //CREAMOS LA SOLICITUD PARA FACTURAR
  @HttpCode(HttpStatus.OK)
  solicitarFacturaPost(@Query('ids') ids: string | string[]) {
    return this.solicitarFactura(ids);
  }

  @UseGuards(SoloPersonalGuard)
  @ValidarAccesoCliente({ tipo: 'seguro', query: 'ids' })
  @Get('solicitar-factura') //OBSOLETO: USAR POST solicitar-factura
  solicitarFactura(@Query('ids') ids: string | string[]) {
    const idsArray = Array.isArray(ids) ? ids : [ids];
    const idsNumber = idsArray.map(Number);

    return this.facturasService.solicitarFactura(idsNumber);
  }

  @UseGuards(SoloPersonalGuard)
  @Post('procesar-facturas-pue') //PONEMOS COMO PAGADAS LAS FACTURAS PUE
  @HttpCode(HttpStatus.OK)
  procesarFacturasPuePost(@Query('ids') ids: string | string[], @Req() req) {
    return this.procesarFacturasPue(ids, req);
  }

  @UseGuards(SoloPersonalGuard)
  @Get('procesar-facturas-pue') //OBSOLETO: USAR POST procesar-facturas-pue
  procesarFacturasPue(@Query('ids') ids: string | string[], @Req() req) {
    const idsArray = Array.isArray(ids) ? ids : [ids];
    const idsNumber = idsArray.map(Number);

    const { userId } = req.user;

    return this.facturasService.procesarFacturasPue(idsNumber, userId);
  }

  @ValidarAccesoCliente({ tipo: 'factura', query: 'ids' })
  @Get('facturas-complementos-pago') //OBTENEMOS LAS FACTURAS QUE SE LES DARA PAGO EN ESE COMPLEMENTO
  facturasParaComplementosPago(@Query('ids') ids: string | string[]) {
    const idsArray = Array.isArray(ids) ? ids : [ids];
    const idsNumber = idsArray.map(Number);

    return this.facturasService.facturasParaComplementosPago(idsNumber);
  }

  //REN-02: LISTADO PAGINADO (?page, pageSize, q, estatus, desde, hasta, origen). VA ANTES DE @Get(':id')
  @Get('listado')
  listado(@Query() consulta: ConsultaFacturasDto, @Req() req) {
    return this.facturasService.listado(
      consulta,
      req.user.userId,
      Number(req.user.rol) === PERFIL_PERSONAL_CLIENTE,
    );
  }

  //AVISO AL INICIAR SESION DEL PERSONAL DEL CLIENTE: FACTURAS PENDIENTES DE PAGO DE SUS CLIENTES
  //VA ANTES DE @Get(':id') PARA QUE NO LA TOME COMO UN ID
  @Get('adeudos-cliente')
  adeudosCliente(@Req() req) {
    if (Number(req.user?.rol) !== PERFIL_CLIENTE) {
      throw new ForbiddenException(
        'Solo disponible para el personal del cliente',
      );
    }

    return this.facturasService.adeudosCliente(req.user.userId);
  }

  @UseGuards(SoloPersonalGuard)
  @Get()
  findAll() {
    return this.facturasService.findAll();
  }

  //OBTENEMOS LAS FACTURAS DEL USUARIO DEL TOKEN (NO EL DE LA URL, PARA QUE NADIE CONSULTE LAS DE OTRO USUARIO)
  @Get(':id')
  findAllId(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    _idUsuario: number,
    @Req() req,
  ) {
    return this.facturasService.findAllId(req.user.userId);
  }

  @ValidarAccesoCliente({ tipo: 'factura', param: 'id' })
  @Get('detalles/:id') //FIJAMOS LA FACTURA
  facturaDetalles(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    idFactura: number,
  ) {
    return this.facturasService.facturaDetalles(idFactura);
  }

  @ValidarAccesoCliente({ tipo: 'factura', param: 'id' })
  @Get('download-pdf/:id') //DESCARGAMOS FACTURA EN PDF
  async downloadPdf(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    idFactura: number,
    @Res() res: Response,
  ) {
    const archivo = await this.facturasService.getPdfFactura(idFactura);
    this.enviarArchivo(res, archivo, 'application/pdf');
  }

  @ValidarAccesoCliente({ tipo: 'factura', param: 'id' })
  @Get('download-xml/:id') //DESCARGAMOS FACTURA EN XML
  async downloadXml(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    idFactura: number,
    @Res() res: Response,
  ) {
    const archivo = await this.facturasService.getXmlFactura(idFactura);
    this.enviarArchivo(res, archivo, 'application/xml; charset=utf-8');
  }

  @ValidarAccesoCliente({ tipo: 'factura', param: 'id' })
  @Get('download-zip/:id') //DESCARGAMOS UN ZIP CON EL XML Y EL PDF DE LA FACTURA
  async downloadZip(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    idFactura: number,
    @Res() res: Response,
  ) {
    const archivo = await this.facturasService.getZipFactura(idFactura);
    this.enviarArchivo(res, archivo, 'application/zip');
  }

  private enviarArchivo(
    res: Response,
    archivo: { nombre: string; buffer: Buffer },
    contentType: string,
  ) {
    res.set({
      'Content-Type': contentType,
      'Content-Disposition': `attachment; filename="${archivo.nombre}"`,
      'Content-Length': archivo.buffer.length,
    });

    res.end(archivo.buffer);
  }

  @ValidarAccesoCliente({ tipo: 'factura', param: 'id' })
  @Patch('fijar/:id') //FIJAMOS LA FACTURA
  fijarFacturaPatch(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    idFactura: number,
  ) {
    return this.fijarFactura(idFactura);
  }

  @ValidarAccesoCliente({ tipo: 'factura', param: 'id' })
  @Get('fijar/:id') //OBSOLETO: USAR PATCH fijar/:id
  fijarFactura(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    idFactura: number,
  ) {
    return this.facturasService.fijarFactura(idFactura);
  }

  @ValidarAccesoCliente({ tipo: 'factura', param: 'id' })
  @Get('listar-facturas-solicitudes/:id') //LISTAMOS LAS FACTURAS
  facturasSolicitudes(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    idFactura: number,
  ) {
    return this.facturasService.facturasSolicitudes(idFactura);
  }

  @ValidarAccesoCliente({ tipo: 'factura', param: 'id' })
  @Get('listar-pagos-facturas/:id') //LISTAMOS LAS FACTURAS
  pagosFacturas(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    idFactura: number,
  ) {
    return this.facturasService.pagosFacturas(idFactura);
  }

  @UseGuards(SoloPersonalGuard)
  @Delete('eliminar/:id') //ELIMINAMOS UNA SOLICITUD DE FACTURA
  eliminarSolicitud(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.facturasService.eliminarSolicitud(id, userId);
  }
}
