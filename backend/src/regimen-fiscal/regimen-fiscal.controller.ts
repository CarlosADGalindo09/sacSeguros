import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, HttpStatus } from '@nestjs/common';
import { RegimenFiscalService } from './regimen-fiscal.service';
import { CreateRegimenFiscalDto } from './dto/create-regimen-fiscal.dto';
import { UpdateRegimenFiscalDto } from './dto/update-regimen-fiscal.dto';

@Controller('regimen-fiscal')
export class RegimenFiscalController {
  constructor(private readonly regimenFiscalService: RegimenFiscalService) {}

  @Get()
  findAll() {
    return this.regimenFiscalService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.regimenFiscalService.findOne(id);
  }
}
