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
} from '@nestjs/common';
import { DistribuidoresService } from './distribuidores.service';
import { CreateDistribuidoresDto } from './dto/create-distribuidores.dto';
import { UpdateDistribuidoresDto } from './dto/update-distribuidores.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { SoloPersonalGuard } from 'src/auth/solo-personal.guard';

@UseGuards(JwtAuthGuard)
@Controller('distribuidores')
export class DistribuidoresController {
  constructor(private readonly distribuidoresService: DistribuidoresService) {}

  @UseGuards(SoloPersonalGuard)
  @Post()
  create(@Body() distribuidor: CreateDistribuidoresDto, @Req() req) {
    const { userId } = req.user;
    return this.distribuidoresService.create(distribuidor, userId);
  }

  @Get()
  findAll() {
    return this.distribuidoresService.findAll();
  }

  /* @Get(':id')
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.distribuidoresService.findOne(id);
  } */

  @UseGuards(SoloPersonalGuard)
  @Patch(':id')
  update(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Body() distribuidor: UpdateDistribuidoresDto,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.distribuidoresService.update(id, distribuidor, userId);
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
    return this.distribuidoresService.remove(id, userId);
  }
}
