import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CodigoPostal } from './entities/codigo-postal.entity';
import { Like, Repository } from 'typeorm';

export const LIMITE_BUSQUEDA_CODIGO_POSTAL = 100;

@Injectable()
export class CodigoPostalService {
  constructor(
    @InjectRepository(CodigoPostal)
    private codigoPostalRepository: Repository<CodigoPostal>,
  ) {}

  findAll() {
    return this.codigoPostalRepository.query(`SELECT * FROM codigo_postal`);
  }

  //REN-01: BUSQUEDA POR PREFIJO (USA EL INDICE IDX_codigo_postal_codigo CUANDO SE CREA). q YA VIENE VALIDADO COMO 3 A 5 DIGITOS
  buscar(q: string) {
    return this.codigoPostalRepository.find({
      select: {
        idCodigoPostal: true,
        nomCodigoPostal: true,
        estadoCP: true,
        municipioCP: true,
        coloniaCP: true,
      },
      where: { nomCodigoPostal: Like(`${q}%`) },
      order: { nomCodigoPostal: 'ASC', coloniaCP: 'ASC' },
      take: LIMITE_BUSQUEDA_CODIGO_POSTAL,
    });
  }
}
