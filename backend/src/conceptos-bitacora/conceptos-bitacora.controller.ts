import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ConceptosBitacoraService } from './conceptos-bitacora.service';
import { CreateConceptosBitacoraDto } from './dto/create-conceptos-bitacora.dto';
import { UpdateConceptosBitacoraDto } from './dto/update-conceptos-bitacora.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('conceptos-bitacora')
export class ConceptosBitacoraController {
  constructor(
    private readonly conceptosBitacoraService: ConceptosBitacoraService,
  ) {}
}
