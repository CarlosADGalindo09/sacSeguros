import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
  UseGuards,
  ParseIntPipe,
  HttpStatus,
} from '@nestjs/common';
import { ComisionistasService } from './comisionistas.service';
import { CreateComisionistasDto } from './dto/create-comisionistas.dto';
import { UpdateComisionistasDto } from './dto/update-comisionistas.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { SoloPersonalGuard } from 'src/auth/solo-personal.guard';

@UseGuards(JwtAuthGuard)
@Controller('comisionistas')
export class ComisionistasController {
  constructor(private readonly comisionistasService: ComisionistasService) {}

  @UseGuards(SoloPersonalGuard)
  @Post()
  create(@Body() comisionista: CreateComisionistasDto, @Req() req) {
    const { userId } = req.user;
    return this.comisionistasService.create(comisionista, userId);
  }

  @Get()
  findAll() {
    return this.comisionistasService.findAll();
  }

  /* @Get(':id')
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.comisionistasService.findOne(id);
  } */

  @UseGuards(SoloPersonalGuard)
  @Patch(':id')
  update(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Body() comisionista: UpdateComisionistasDto,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.comisionistasService.update(id, comisionista, userId);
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
    return this.comisionistasService.remove(id, userId);
  }
}
