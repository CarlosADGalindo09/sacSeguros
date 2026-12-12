import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateContenedoresDto } from './dto/create-contenedores.dto';
import { UpdateContenedoresDto } from './dto/update-contenedores.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Contenedores } from './entities/contenedores.entity';
import { Repository } from 'typeorm';

@Injectable()
export class ContenedoresService {
  constructor(
    @InjectRepository(Contenedores)
    private contenedorRepository: Repository<Contenedores>,
  ) {}

  findAll() {
    return this.contenedorRepository.query(
      `SELECT * FROM contenedores WHERE idEstatusC=1`,
    );
  }
}
