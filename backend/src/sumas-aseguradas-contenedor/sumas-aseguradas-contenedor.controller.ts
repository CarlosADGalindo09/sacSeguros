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
import { SumasAseguradasContenedorService } from './sumas-aseguradas-contenedor.service';
import { CreateSumasAseguradasContenedorDto } from './dto/create-sumas-aseguradas-contenedor.dto';
import { UpdateSumasAseguradasContenedorDto } from './dto/update-sumas-aseguradas-contenedor.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('sumas-aseguradas-contenedor')
export class SumasAseguradasContenedorController {
  constructor(
    private readonly sumasAseguradasContenedorService: SumasAseguradasContenedorService,
  ) {}

  @Get()
  findAll() {
    return this.sumasAseguradasContenedorService.findAll();
  }
}
