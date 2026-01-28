import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ConceptosBitacoraService } from './conceptos-bitacora.service';
import { CreateConceptosBitacoraDto } from './dto/create-conceptos-bitacora.dto';
import { UpdateConceptosBitacoraDto } from './dto/update-conceptos-bitacora.dto';

@Controller('conceptos-bitacora')
export class ConceptosBitacoraController {
  constructor(private readonly conceptosBitacoraService: ConceptosBitacoraService) {}

  @Post()
  create(@Body() createConceptosBitacoraDto: CreateConceptosBitacoraDto) {
    return this.conceptosBitacoraService.create(createConceptosBitacoraDto);
  }

  @Get()
  findAll() {
    return this.conceptosBitacoraService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.conceptosBitacoraService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateConceptosBitacoraDto: UpdateConceptosBitacoraDto) {
    return this.conceptosBitacoraService.update(+id, updateConceptosBitacoraDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.conceptosBitacoraService.remove(+id);
  }
}
