import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
  HttpStatus,
} from '@nestjs/common';
import { UbicacionesBienesService } from './ubicaciones-bienes.service';
import { CreateUbicacionesBienesDto } from './dto/create-ubicaciones-bienes.dto';
import { UpdateUbicacionesBienesDto } from './dto/update-ubicaciones-bienes.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('ubicaciones-bienes')
export class UbicacionesBienesController {
  constructor(
    private readonly ubicacionesBienesService: UbicacionesBienesService,
  ) {}

  @Get() //TODOS
  findAll() {
    return this.ubicacionesBienesService.findAll();
  }

  @Get(':id') //AL ELEGIR EL TIPO DE TRANSPORTE SE SABE CUALES REGISTROS MANDAR
  findAllId(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    idTransporte: number,
  ) {
    return this.ubicacionesBienesService.findAllId(idTransporte);
  }
}
