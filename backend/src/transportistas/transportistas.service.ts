import {
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { CreateTransportistasDto } from './dto/create-transportistas.dto';
import { UpdateTransportistasDto } from './dto/update-transportistas.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Transportistas } from './entities/transportistas.entity';
import { Repository } from 'typeorm';
import { BitacoraService } from 'src/bitacora/bitacora.service';

@Injectable()
export class TransportistasService implements OnModuleInit {
  private readonly logger = new Logger(TransportistasService.name);

  constructor(
    @InjectRepository(Transportistas)
    private transportistaRepository: Repository<Transportistas>,
    readonly bitacoraService: BitacoraService,
  ) {}

  async onModuleInit() {
    try {
      await this.migrarLineasTransportistasSeguros();
    } catch (error) {
      //NO SE DETIENE EL SERVIDOR, PERO QUEDA REGISTRADO PARA REVISARLO
      this.logger.error(
        `No fue posible migrar las lineas transportistas de seguros: ${(error as Error).message}`,
        (error as Error).stack,
      );
    }
  }

  //ANTES EL NOMBRE DE LA LINEA TRANSPORTISTA SE CAPTURABA COMO TEXTO EN seguros.nomLineaTransporteSeg.
  //AHORA SE GUARDA EL ID DEL TRANSPORTISTA EN seguros.idTransportistaSeg. LOS NOMBRES CAPTURADOS
  //SE DAN DE ALTA EN EL CATALOGO Y SE LIGAN A SU SEGURO. SOLO TOCA LOS SEGUROS SIN idTransportistaSeg.
  private async migrarLineasTransportistasSeguros() {
    const nombres: { nombre: string }[] =
      await this.transportistaRepository.query(
        `SELECT DISTINCT UPPER(TRIM(nomLineaTransporteSeg)) AS nombre FROM seguros
       WHERE idTransportistaSeg IS NULL AND nomLineaTransporteSeg IS NOT NULL AND TRIM(nomLineaTransporteSeg)<>''`,
      );

    if (nombres.length === 0) return;

    for (const { nombre } of nombres) {
      const existe = await this.transportistaRepository.query(
        `SELECT idTransportista FROM transportistas WHERE UPPER(TRIM(nomTransportista))=? AND idEstatusT=1 LIMIT 1`,
        [nombre],
      );

      if (existe.length === 0) {
        await this.transportistaRepository.save(
          this.transportistaRepository.create({
            nomTransportista: nombre.substring(0, 65),
            isMonitoreoEspecializadoT: false,
          }),
        );
      }
    }

    await this.transportistaRepository.query(
      `UPDATE seguros s
       JOIN (SELECT UPPER(TRIM(nomTransportista)) AS nombre, MIN(idTransportista) AS idTransportista
             FROM transportistas WHERE idEstatusT=1 GROUP BY UPPER(TRIM(nomTransportista))) t
         ON UPPER(TRIM(s.nomLineaTransporteSeg))=t.nombre
       SET s.idTransportistaSeg=t.idTransportista
       WHERE s.idTransportistaSeg IS NULL`,
    );

    this.logger.log(
      `Lineas transportistas migradas al catalogo de transportistas: ${nombres.length}`,
    );
  }

  async create(transportista: CreateTransportistasDto, idUsuarioReq) {
    const newTransportista = this.transportistaRepository.create({
      ...transportista,
      nomTransportista: transportista.nomTransportista.trim(),
    });
    const transportistaSave =
      await this.transportistaRepository.save(newTransportista);

    if (!transportistaSave) {
      throw new HttpException(
        'Error al registrar el transportista',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'TRANSPORTISTAS',
      idAccionB: 1,
      idRegistroB: transportistaSave.idTransportista,
    };

    await this.bitacoraService.registerBitacora(bitacora);

    //SE REGRESA EL REGISTRO PARA QUE EL FORMULARIO DE SEGUROS LO PUEDA SELECCIONAR AL CREARLO
    return transportistaSave;
  }

  findAll() {
    return this.transportistaRepository.find({
      where: { idEstatusT: 1 },
      order: { nomTransportista: 'ASC' },
    });
  }

  async update(
    id: number,
    transportista: UpdateTransportistasDto,
    idUsuarioReq,
  ) {
    const transportistaFound = await this.transportistaRepository.findOne({
      where: {
        idTransportista: id,
        idEstatusT: 1,
      },
    });

    if (!transportistaFound) {
      throw new HttpException(
        'El transportista no existe',
        HttpStatus.NOT_FOUND,
      ); //codigo 404
    }

    const transportistaUpdate = Object.assign(transportistaFound, {
      ...transportista,
      nomTransportista: transportista.nomTransportista.trim(),
    });
    const transportistaSave =
      await this.transportistaRepository.save(transportistaUpdate);

    if (!transportistaSave) {
      throw new HttpException(
        'Error al actualizar el transportista',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'TRANSPORTISTAS',
      idAccionB: 2,
      idRegistroB: id,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }

  async remove(id: number, idUsuarioReq) {
    const transportistaFound = await this.transportistaRepository.findOne({
      where: {
        idTransportista: id,
        idEstatusT: 1,
      },
    });

    if (!transportistaFound) {
      throw new HttpException(
        'El transportista no existe',
        HttpStatus.NOT_FOUND,
      ); //codigo 404
    }

    const transportistaSave = await this.transportistaRepository.update(
      { idTransportista: id },
      { idEstatusT: 0 },
    );

    if (!transportistaSave) {
      throw new HttpException(
        'Error al eliminar el transportista',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'TRANSPORTISTAS',
      idAccionB: 5,
      idRegistroB: id,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }
}
