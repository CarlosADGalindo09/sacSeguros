import { Injectable } from '@nestjs/common';
import { CreateSumasAseguradasContenedorDto } from './dto/create-sumas-aseguradas-contenedor.dto';
import { UpdateSumasAseguradasContenedorDto } from './dto/update-sumas-aseguradas-contenedor.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { SumasAseguradasContenedor } from './entities/sumas-aseguradas-contenedor.entity';
import { Repository } from 'typeorm';

@Injectable()
export class SumasAseguradasContenedorService {
  constructor(
    @InjectRepository(SumasAseguradasContenedor)
    private sumasAseguradasContenedorRepository: Repository<SumasAseguradasContenedor>,
  ) {}

  findAll() {
    return this.sumasAseguradasContenedorRepository.find();
  }
}
