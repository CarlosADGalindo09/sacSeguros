import { Injectable } from '@nestjs/common';
import { CreateConceptosBitacoraDto } from './dto/create-conceptos-bitacora.dto';
import { UpdateConceptosBitacoraDto } from './dto/update-conceptos-bitacora.dto';

@Injectable()
export class ConceptosBitacoraService {
  create(createConceptosBitacoraDto: CreateConceptosBitacoraDto) {
    return 'This action adds a new conceptosBitacora';
  }

  findAll() {
    return `This action returns all conceptosBitacora`;
  }

  findOne(id: number) {
    return `This action returns a #${id} conceptosBitacora`;
  }

  update(id: number, updateConceptosBitacoraDto: UpdateConceptosBitacoraDto) {
    return `This action updates a #${id} conceptosBitacora`;
  }

  remove(id: number) {
    return `This action removes a #${id} conceptosBitacora`;
  }
}
