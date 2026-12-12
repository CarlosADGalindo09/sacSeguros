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
import { PuertoAeropuertoService } from './puerto-aeropuerto.service';
import { CreatePuertoAeropuertoDto } from './dto/create-puerto-aeropuerto.dto';
import { UpdatePuertoAeropuertoDto } from './dto/update-puerto-aeropuerto.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('puerto-aeropuerto')
export class PuertoAeropuertoController {
  constructor(
    private readonly puertoAeropuertoService: PuertoAeropuertoService,
  ) {}

  @Get(':id')
  findAllId(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    idTransporte: number,
  ) {
    return this.puertoAeropuertoService.findAllId(idTransporte);
  }
}
