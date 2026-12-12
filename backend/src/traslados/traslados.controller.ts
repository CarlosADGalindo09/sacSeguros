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
import { TrasladosService } from './traslados.service';
import { CreateTrasladosDto } from './dto/create-traslados.dto';
import { UpdateTrasladosDto } from './dto/update-traslados.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { SoloPersonalGuard } from 'src/auth/solo-personal.guard';

@UseGuards(JwtAuthGuard)
@Controller('traslados')
export class TrasladosController {
  constructor(private readonly trasladosService: TrasladosService) {}

  @UseGuards(SoloPersonalGuard)
  @Post()
  create(@Body() traslado: CreateTrasladosDto, @Req() req) {
    const { userId } = req.user;
    return this.trasladosService.create(traslado, userId);
  }

  @Get()
  findAll() {
    return this.trasladosService.findAll();
  }

  @UseGuards(SoloPersonalGuard)
  @Patch(':id')
  update(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Body() traslado: UpdateTrasladosDto,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.trasladosService.update(id, traslado, userId);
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
    return this.trasladosService.remove(id, userId);
  }
}
