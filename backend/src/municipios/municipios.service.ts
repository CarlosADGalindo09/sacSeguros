import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateMunicipiosDto } from './dto/create-municipios.dto';
import { UpdateMunicipiosDto } from './dto/update-municipios.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Municipios } from './entities/municipios.entity';
import { Repository } from 'typeorm';

@Injectable()
export class MunicipiosService {

  constructor(@InjectRepository(Municipios) private municipiosRepository:Repository<Municipios>){}

  findAll() {
    return this.municipiosRepository.query(
      'SELECT *,nomEstado FROM municipios INNER JOIN estados ON municipios.idEstadoM=estados.idEstado'
    );
  }

  async findOneMunicipio(id: number) {
    const municipioFound= await this.municipiosRepository.query(`SELECT *,nomEstado FROM municipios INNER JOIN estados ON municipios.idEstadoM=estados.idEstado WHERE id_municipio=${id}`);

    if(!municipioFound){
      throw new HttpException('El municipio no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    return municipioFound;
  }
}
