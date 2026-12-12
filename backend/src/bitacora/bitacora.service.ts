import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { CreateBitacoraDto } from './dto/create-bitacora.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Bitacora } from './entities/bitacora.entity';
import { Repository } from 'typeorm';
import {
  RESULTADO_EXITO,
  almacenBitacora,
  datosDeLaPeticion,
  idConcepto,
  nombreConcepto,
  nombreDelRegistro,
} from './registro-bitacora';

//EVENTO QUE NO SALE DE UN CRUD (INICIO DE SESION, DESCARGAS, CORREOS...)
export interface EventoBitacora {
  idUsuario: number;
  nomTabla: string;
  //NOMBRE DEL CONCEPTO (VER CONCEPTOS EN registro-bitacora.ts)
  concepto: string;
  descripcion: string;
  idRegistro?: number;
  resultado?: string;
  //SI SE INDICA, REEMPLAZA LOS DATOS ENVIADOS EN LA PETICION
  detalle?: Record<string, unknown>;
}

@Injectable()
export class BitacoraService {
  private readonly logger = new Logger(BitacoraService.name);

  constructor(
    @InjectRepository(Bitacora)
    private bitacoraRepository: Repository<Bitacora>,
  ) {}

  //LO USAN LOS CRUD DE CADA MODULO. AHORA ADEMAS GUARDA LA DESCRIPCION, IP, NAVEGADOR, RUTA Y DATOS ENVIADOS
  async registerBitacora(bitacora: CreateBitacoraDto) {
    const contexto = almacenBitacora.getStore();
    if (contexto) contexto.registrado = true;

    const concepto = await nombreConcepto(
      this.bitacoraRepository.manager,
      bitacora.idAccionB,
    ).catch(() => 'REALIZO UNA ACCION');
    const nombre = nombreDelRegistro(contexto?.obtenerDetalle());

    const newBitacora = this.bitacoraRepository.create({
      ...bitacora,
      ...datosDeLaPeticion(contexto),
      descripcionB:
        `${concepto} EN ${bitacora.nomTablaB}${nombre ? `: ${nombre}` : ''} (ID ${bitacora.idRegistroB})`.slice(
          0,
          500,
        ),
      resultadoB: RESULTADO_EXITO,
    });
    const bitacoraSave = await this.bitacoraRepository.save(newBitacora);

    if (!bitacoraSave) {
      throw new HttpException(
        'Error al registrar en la bitacora',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    return bitacoraSave;
  }

  //REGISTRA UN EVENTO. NUNCA LANZA ERROR: UNA FALLA DE LA BITACORA NO DEBE IMPEDIR LA OPERACION DEL USUARIO
  async registrarEvento(evento: EventoBitacora) {
    try {
      const contexto = almacenBitacora.getStore();
      if (contexto) contexto.registrado = true;

      const datosPeticion = datosDeLaPeticion(contexto);

      await this.bitacoraRepository.save(
        this.bitacoraRepository.create({
          idUsuarioB: evento.idUsuario,
          nomTablaB: evento.nomTabla.slice(0, 55),
          idAccionB: await idConcepto(
            this.bitacoraRepository.manager,
            evento.concepto,
          ),
          idRegistroB: evento.idRegistro ?? 0,
          ...datosPeticion,
          detalleB: evento.detalle
            ? JSON.stringify(evento.detalle)
            : (datosPeticion.detalleB ?? null),
          descripcionB: evento.descripcion.slice(0, 500),
          resultadoB: evento.resultado ?? RESULTADO_EXITO,
        }),
      );
    } catch (error) {
      this.logger.warn(
        `No se pudo registrar en la bitacora: ${(error as Error).message}`,
      );
    }
  }

  //POR RANGO DE FECHAS (AAAA-MM-DD). SIN RANGO SE REGRESAN LOS ULTIMOS 30 DIAS PARA NO CARGAR TODA LA TABLA
  findAll(fechaDesde?: string, fechaHasta?: string) {
    const condiciones: string[] = [];
    const parametros: string[] = [];

    if (fechaDesde) {
      condiciones.push('b.fechaB >= ?');
      parametros.push(fechaDesde);
    }

    if (fechaHasta) {
      condiciones.push('b.fechaB <= ?');
      parametros.push(fechaHasta);
    }

    if (!fechaDesde && !fechaHasta) {
      condiciones.push('b.fechaB >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)');
    }

    //LEFT JOIN: LOS INTENTOS DE LOGIN CON UN CORREO QUE NO EXISTE NO TIENEN USUARIO
    return this.bitacoraRepository.query(
      `SELECT b.idBitacora, b.idUsuarioB, u.nomUsuario, u.correoU, b.nomTablaB, b.idAccionB, c.nomConceptoBitacora,
              b.idRegistroB, DATE_FORMAT(b.fechaB, '%Y-%m-%d') AS fechaB, b.horaB,
              b.descripcionB, b.detalleB, b.ipB, b.navegadorB, b.rutaB, b.resultadoB
       FROM bitacora b
       LEFT JOIN usuarios u ON b.idUsuarioB = u.idUsuario
       LEFT JOIN conceptos_bitacora c ON b.idAccionB = c.idConceptoBitacora
       WHERE ${condiciones.join(' AND ')}
       ORDER BY b.idBitacora DESC
       LIMIT 10000`,
      parametros,
    );
  }
}
