import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  HttpStatus,
  UseGuards,
  Req,
} from '@nestjs/common';
import { LineaTransporteService } from './linea-transporte.service';
import { CreateLineaTransporteDto } from './dto/create-linea-transporte.dto';
import { UpdateLineaTransporteDto } from './dto/update-linea-transporte.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { SoloPersonalGuard } from 'src/auth/solo-personal.guard';

@UseGuards(JwtAuthGuard)
@Controller('linea-transporte')
export class LineaTransporteController {
  constructor(
    private readonly lineaTransporteService: LineaTransporteService,
  ) {}

  @UseGuards(SoloPersonalGuard)
  @Post()
  create(@Body() lineaTransporte: CreateLineaTransporteDto, @Req() req) {
    const { userId } = req.user;
    return this.lineaTransporteService.create(lineaTransporte, userId);
  }

  @Get()
  findAll() {
    return this.lineaTransporteService.findAll();
  }

  @UseGuards(SoloPersonalGuard)
  @Patch(':id')
  update(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Body() lineaTransporte: UpdateLineaTransporteDto,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.lineaTransporteService.update(id, lineaTransporte, userId);
  }

  @UseGuards(SoloPersonalGuard)
  @Delete(':id')
  remove(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.lineaTransporteService.remove(id, userId);
  }
}
