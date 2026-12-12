import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateEmpresaDto } from './dto/create-empresa.dto';
import { UpdateEmpresaDto } from './dto/update-empresa.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Empresa } from './entities/empresa.entity';
import { Repository } from 'typeorm';
import { BitacoraService } from 'src/bitacora/bitacora.service';

@Injectable()
export class EmpresaService {
  constructor(
    @InjectRepository(Empresa) private empresaRepository: Repository<Empresa>,
    readonly bitacoraService: BitacoraService,
  ) {}

  findOne() {
    return this.empresaRepository.findOneBy({ idEmpresa: 1 });
  }

  async update(id: number, empresa: UpdateEmpresaDto, idUsuarioReq) {
    const empresaFound = await this.empresaRepository.findOneBy({
      idEmpresa: id,
    });

    if (!empresaFound) {
      throw new HttpException('La empresa no existe', HttpStatus.NOT_FOUND); //codigo 404
    }

    const empresaUpdate = Object.assign(empresaFound, empresa);
    const empresaSave = await this.empresaRepository.save(empresaUpdate);

    if (!empresaSave) {
      throw new HttpException(
        'Error al actualizar la empresa',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'EMPRESA',
      idAccionB: 3,
      idRegistroB: id,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }
}
