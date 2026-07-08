import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, HttpStatus } from '@nestjs/common';
import { ComoditiesService } from './comodities.service';
import { CreateComodityDto } from './dto/create-comodity.dto';
import { UpdateComodityDto } from './dto/update-comodity.dto';

@Controller('comodities')
export class ComoditiesController {
  constructor(private readonly comoditiesService: ComoditiesService) {}

  @Get(':id')
  findAll(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idSolicitud: number) {
    return this.comoditiesService.findAll(idSolicitud);
  }

}
