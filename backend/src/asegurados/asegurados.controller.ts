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
  Req,
  UseGuards,
} from '@nestjs/common';
import { AseguradosService } from './asegurados.service';
import { CreateAseguradosDto } from './dto/create-asegurados.dto';
import { UpdateAseguradosDto } from './dto/update-asegurados.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { SoloPersonalGuard } from 'src/auth/solo-personal.guard';

@UseGuards(JwtAuthGuard)
@Controller('asegurados')
export class AseguradosController {
  constructor(private readonly aseguradosService: AseguradosService) {}

  @UseGuards(SoloPersonalGuard)
  @Post()
  create(@Body() asegurado: CreateAseguradosDto, @Req() req) {
    const { userId } = req.user;
    return this.aseguradosService.create(asegurado, userId);
  }

  @Get()
  findAll() {
    return this.aseguradosService.findAll();
  }

  @UseGuards(SoloPersonalGuard)
  @Patch(':id')
  update(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Body() asegurado: UpdateAseguradosDto,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.aseguradosService.update(id, asegurado, userId);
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
    return this.aseguradosService.remove(id, userId);
  }
}
