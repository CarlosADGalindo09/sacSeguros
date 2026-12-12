import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
  ParseIntPipe,
  HttpStatus,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  HttpCode,
  Res,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { BeneficiariosService } from './beneficiarios.service';
import { CreateBeneficiariosDto } from './dto/create-beneficiarios.dto';
import { UpdateBeneficiariosDto } from './dto/update-beneficiarios.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import {
  AccesoClienteGuard,
  ValidarAccesoCliente,
} from 'src/auth/acceso-cliente.guard';
import { SoloPersonalGuard } from 'src/auth/solo-personal.guard';
import { PERFIL_PERSONAL_CLIENTE } from 'src/perfiles/permisos.constants';
import {
  leerConstanciaFiscal,
  validarArchivoPdf,
} from './utils/constancia-fiscal';

const TAMANO_MAXIMO_CONSTANCIA = 5 * 1024 * 1024;

//EL ARCHIVO SE RECIBE EN MEMORIA: SE VALIDA ANTES DE ESCRIBIRLO EN DISCO
const recibirConstancia = () =>
  FileInterceptor('constancia', {
    limits: { fileSize: TAMANO_MAXIMO_CONSTANCIA * 2 },
  });
const validarConstancia = () =>
  new ParseFilePipe({
    fileIsRequired: false,
    validators: [
      new MaxFileSizeValidator({
        maxSize: TAMANO_MAXIMO_CONSTANCIA,
        message: 'La constancia debe pesar máximo 5 MB',
      }),
    ],
  });

//AccesoClienteGuard: LOS USUARIOS DEL CLIENTE (PERFIL 3) SOLO ACCEDEN A LO DE SU CLIENTE BASE
@UseGuards(JwtAuthGuard, AccesoClienteGuard)
@Controller('beneficiarios')
export class BeneficiariosController {
  constructor(private readonly beneficiariosService: BeneficiariosService) {}

  @Post() //CREAMOS EL BENEFICIARIO
  create(@Body() beneficiario: CreateBeneficiariosDto, @Req() req) {
    const { userId } = req.user;
    beneficiario.idUsuarioB = userId;
    return this.beneficiariosService.create(beneficiario, userId);
  }

  @HttpCode(HttpStatus.OK)
  @Post('constancia/leer') //LEE LA CONSTANCIA DE SITUACION FISCAL PARA LLENAR LA CAPTURA (NO LA GUARDA)
  @UseInterceptors(recibirConstancia())
  leerConstancia(
    @UploadedFile(validarConstancia()) archivo: Express.Multer.File,
  ) {
    return leerConstanciaFiscal(validarArchivoPdf(archivo).buffer);
  }

  @Post(':id/constancia') //GUARDA LA CONSTANCIA DE SITUACION FISCAL DEL BENEFICIARIO
  @UseInterceptors(recibirConstancia())
  guardarConstancia(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @UploadedFile(validarConstancia()) archivo: Express.Multer.File,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.beneficiariosService.guardarConstancia(
      id,
      validarArchivoPdf(archivo).buffer,
      userId,
    );
  }

  @Get(':id/constancia') //DESCARGA LA CONSTANCIA DE SITUACION FISCAL DEL BENEFICIARIO
  async descargarConstancia(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Req() req,
    @Res() res: Response,
  ) {
    const { userId } = req.user;
    const archivo = await this.beneficiariosService.getConstancia(id, userId);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${archivo.nombre}"`,
      'Content-Length': archivo.buffer.length,
    });

    res.end(archivo.buffer);
  }

  @UseGuards(SoloPersonalGuard)
  @Get() //OBTENEMOS TODOS LOS BENEFICIARIOS
  findAll() {
    return this.beneficiariosService.findAll();
  }

  //OBTENEMOS TODOS LOS BENEFICIARIOS DE CIERTO CLIENTE. EL USUARIO DEL CLIENTE SOLO CONSULTA LOS SUYOS:
  //SE USA EL USUARIO DE LA SESION, NO EL DE LA URL
  @Get(':id')
  findAllId(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Req() req,
  ) {
    return this.beneficiariosService.findAllId(
      Number(req.user.rol) === PERFIL_PERSONAL_CLIENTE ? req.user.userId : id,
    );
  }

  //SEG-13: PATCH PARA ACTIVAR/DESACTIVAR. EL GET SE MANTIENE POR COMPATIBILIDAD
  @UseGuards(SoloPersonalGuard)
  @Patch('deducible-safelink/:id') //ACTIVAMOS O DESACTIVAMOS EL DEDUCIBLE
  deducibleSafelinkPatch(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Req() req,
  ) {
    return this.deducibleSafelink(id, req);
  }

  @UseGuards(SoloPersonalGuard)
  @Get('deducible-safelink/:id') //OBSOLETO: USAR PATCH deducible-safelink/:id
  deducibleSafelink(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.beneficiariosService.deducibleSafelink(id, userId);
  }

  /* @Get('seguros/:id')
  findAllIdSeguros(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.beneficiariosService.findAllIdSeguros(id);
  } */

  @ValidarAccesoCliente({ tipo: 'beneficiario', param: 'id' })
  @Patch(':id') //ACTUALIZAMOS DATOS DEL BENEFICIARIO
  update(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Body() beneficiario: UpdateBeneficiariosDto,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.beneficiariosService.update(id, beneficiario, userId);
  }

  @ValidarAccesoCliente({ tipo: 'beneficiario', param: 'id' })
  @Delete(':id') //ELIMINAMOS EL BENAFICIARIO
  remove(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.beneficiariosService.remove(id, userId);
  }
}
