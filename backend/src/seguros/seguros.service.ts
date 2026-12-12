import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { consultarPaginado, ConsultaSegurosDto } from 'src/api/paginacion';
import { CreateSegurosDto } from './dto/create-seguros.dto';
import { UpdateSegurosDto } from './dto/update-seguros.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { httpProveedor } from 'src/utils/http-proveedores';
import {
  BLOQUEO_SIN_ESPERA,
  ejecutarConBloqueo,
} from 'src/utils/transaccion-con-bloqueo';
import {
  TIPO_SOLICITUD_CONTENEDOR,
  validarCapturaCarga,
  validarCapturaContenedor,
} from './utils/validar-captura';
import { EntityManager, In, Not, Repository } from 'typeorm';
import { Seguros } from './entities/seguros.entity';
import { Asegurados } from 'src/asegurados/entities/asegurados.entity';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { Clientes } from 'src/clientes/entities/clientes.entity';
import { Empresa } from 'src/empresa/entities/empresa.entity';
import { Cotizaciones } from 'src/cotizaciones/entities/cotizaciones.entity';
import { SearchRangoComisiones } from './dto/search-rango-comisiones.dto';
import { ComisionistaCliente } from 'src/comisionista-cliente/entities/comisionista-cliente.entity';
import { DistribuidorCliente } from 'src/distribuidor-cliente/entities/distribuidor-cliente.entity';
import { Beneficiarios } from 'src/beneficiarios/entities/beneficiarios.entity';
import { BitacoraService } from 'src/bitacora/bitacora.service';
import { GetTokenSafeLinkService } from 'src/utils/get-token-safelink.service';
import { ThrowErrorService } from 'src/utils/throw-error.service';
import { SendSolicitudMailService } from './utils/send-solicitud-mail.service';
import { SaveCalculoDto } from './dto/save-calculo.dto';
import {
  CAMPOS_COMPLEMENTARIOS_CARGA,
  CAMPOS_COMPLEMENTARIOS_CONTENEDOR,
  UpdateDatosComplementariosDto,
} from './dto/update-datos-complementarios.dto';
import {
  isComodityMonitoreoEspecializado,
  isMontoMonitoreoEspecializado,
} from './utils/monitoreo-especializado';
import {
  calcularCostosCarga,
  calcularCostosContenedor,
  CostosCalculados,
  obtenerCostoMinimoCarga,
} from './utils/calculo-costos';

@Injectable()
export class SegurosService {
  //TIPOS DE SOLICITUD DE CARGA: 17980 ESTANDAR, 18013 DEDUCIBLE 0
  static readonly TIPOS_CARGA = [17980, 18013];

  //ESTATUS: 0 SOLICITUD, 1 BORRADOR, 2 CERTIFICADO, 3 CALCULADO, 4 FACTURADO, 5 PAGADO
  static readonly ESTATUS_SOLICITUD = 0;
  static readonly ESTATUS_BORRADOR = 1;
  static readonly ESTATUS_CERTIFICADO = 2;
  static readonly ESTATUS_CALCULADO = 3;

  constructor(
    @InjectRepository(Seguros) private segurosRepository: Repository<Seguros>,
    @InjectRepository(Asegurados)
    private aseguradoMerRepository: Repository<Asegurados>,
    @InjectRepository(Usuarios) private usuarioRepository: Repository<Usuarios>,
    @InjectRepository(Clientes) private clienteRepository: Repository<Clientes>,
    @InjectRepository(Beneficiarios)
    private beneficiarioRepository: Repository<Beneficiarios>,
    @InjectRepository(ComisionistaCliente)
    private comisionistaClienteRepository: Repository<ComisionistaCliente>,
    @InjectRepository(DistribuidorCliente)
    private distribuidorClienteRepository: Repository<DistribuidorCliente>,
    @InjectRepository(Empresa) private empresaRepository: Repository<Empresa>,
    @InjectRepository(Cotizaciones)
    private cotizacionesRepository: Repository<Cotizaciones>,
    private readonly sendSolicitudMailService: SendSolicitudMailService,
    readonly bitacoraService: BitacoraService,
    private readonly getTokenSafeLinkService: GetTokenSafeLinkService,
    private readonly throwErrorService: ThrowErrorService,
  ) {}

  async createCarga(seguro: CreateSegurosDto, idUsuarioReq: number) {
    let seguroSave: any;
    let tipoCambioMxnVar: number | null = null;

    //OBTENEMOS LA FECHA DE HOY EN FORMATO AAAA/MM/DD
    const today = this.getFechaHoy();

    //OBTENEMOS LA HORA EN FORMATO HH:MM:SS
    const hora = this.getHora();

    //OBTENEMOS EL TOTAL DE MILISEGUNDOS
    const [hoursIni, minutesIni] = hora.split(':').map(Number);
    const totalMilliseconds = hoursIni * 3600000 + minutesIni * 60000;

    //VAL-01: LAS MISMAS REGLAS DE CAPTURA QUE LA PANTALLA, ANTES DE LLAMAR A SAFELINK
    await this.validarCaptura([seguro], true);

    //ASIGNAMOS EL USUARIO QUE CAPTURO LA SOLICITUD
    seguro.idUsuarioSeg = idUsuarioReq;

    //OBTENEMOS LOS DATOS DEL USUARIO
    const usuarioFound = await this.usuarioRepository.findOneBy({
      idUsuario: idUsuarioReq,
    });

    if (!usuarioFound) {
      throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
    }

    //OBTENEMOS EL TOKEN DE SAFELINK
    const tokenSafelink =
      await this.getTokenSafeLinkService.getTokenSafeLink(usuarioFound);

    let getTipoCambioSafeLink: any;
    try {
      getTipoCambioSafeLink = await httpProveedor.get(
        `${process.env.URL_API_SAFELINK}/getTipoCambio/date/${today}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': `${process.env.API_KEY_SAFELINK}`,
            Authorization: `Bearer ${tokenSafelink}`,
          },
        },
      );
    } catch (error) {
      this.throwErrorService.throwErrorService(
        'Obtenemos el tipo de cambio de safelink',
        error,
        HttpStatus.UNAUTHORIZED,
      );
    }

    tipoCambioMxnVar = Number(getTipoCambioSafeLink.data.data.tipo_cambio);

    //OBTENEMOS EL ASEGURADO
    const aseguradoFound = await this.aseguradoMerRepository.findOneBy({
      isDefaultA: true,
    });

    if (!aseguradoFound) {
      throw new HttpException('Asegurado no encontrado', HttpStatus.NOT_FOUND);
    }

    seguro.idProveedorSeg = aseguradoFound.idAsegurado;

    //VAMOS A VER QUE TIPO DE SEGURO SE LE VA A ASIGNAR DEPENDIENDO DE LOS DATOS CAPTURADOS
    //OBTENEMOS LOS DATOS DEL CLIENTE
    const clienteFound = await this.clienteRepository.findOneBy({
      idCliente: seguro.idClienteSeg,
    });

    if (!clienteFound) {
      throw new HttpException('Cliente no encontrado', HttpStatus.NOT_FOUND);
    }

    //OBTENEMOS LOS DATOS DE LA EMPRESA
    const empresaFound = await this.empresaRepository.findOneBy({
      idEmpresa: 1,
    });

    if (!empresaFound) {
      throw new HttpException('Empresa no encontrada', HttpStatus.NOT_FOUND);
    }

    //ASIGNAMOS EL IVA CON EL QUE SE VA A TRABAJAR
    seguro.ivaAsignadoSeg = Number(empresaFound.cuotaIvaE);

    //OBTENEMOS LOS DATOS DEL BENEFICIARIO
    const beneficiarioFound = await this.beneficiarioRepository.findOneBy({
      idBeneficiario: seguro.idBeneficiarioSeg,
    });

    if (!beneficiarioFound) {
      throw new HttpException(
        'Beneficiario no encontrado',
        HttpStatus.NOT_FOUND,
      );
    }

    let responseSafeLinkCarga: any,
      responseSafeLinkContenedorUno: any,
      responseSafeLinkContenedorDos: any,
      sumaAseguradaContenedorUno: number,
      sumaAseguradaContenedorDos: number;

    //VERIFICAMOS QUE CUOTA TIENE POR DEFAULT EL CLIENTE
    seguro.cuotaAsignadaClienteSeg = Number(clienteFound.cuotaAsignadaC);

    //SI ES DIFERENTE DE PESO MXN SE OBTIENE EL TIPO DE CAMBIO
    let costoMercanciaMxnVar: number;
    if (Number(seguro.idMonedaSeg) != 1) {
      costoMercanciaMxnVar =
        tipoCambioMxnVar * Number(seguro.costoMercanciaSeg);
    } else {
      costoMercanciaMxnVar = Number(seguro.costoMercanciaSeg);
    }

    seguro.costoMercanciaSeg = costoMercanciaMxnVar;
    seguro.costoMercanciaMxnSeg = costoMercanciaMxnVar;

    //OBTENEMOS EL ATRIBUTO MARINE DE SAFELINK DE CARGA
    const { idAtributoMarineCarga, idOficinaProducto } =
      await this.getPolizaAutomaticaSafelinkCarga(
        seguro,
        tokenSafelink,
        beneficiarioFound.idBeneficiarioSafeLink,
        costoMercanciaMxnVar,
      );

    //OBTENEMOS LAS CONDICIONES DE LA POLIZA
    const {
      condicionObligatoriaSafelinkSeg,
      transporteBuqueSafelinkSeg,
      rutasProgramadasSafelinkSeg,
      caminosCuotaSafelinkSeg,
      telefonosCelularesSafelinkSeg,
      sellosCandadosSafelinkSeg,
      revisionExhaustivaSafelinkSeg,
      dimensionesCapacidadSafelinkSeg,
      estadiaSafelinkSeg,
      sistemasMonitoreoSafelinkSeg,
      monitoreoGpsSafelinkSeg,
      textoDefaultSafelinkSeg,
    } = await this.getCondicionesPolizaSafelink(
      idAtributoMarineCarga,
      seguro.idEstadoOrigenCoberturaSeg,
      seguro.idEstadoDestinoCoberturaSeg,
      seguro.idComoditySeg,
      tokenSafelink,
      seguro.idTipoSolicitudSeg,
    );

    //SI ESTA DENTRO DEL TIEMPO NO LABORAL DE SAC
    if (
      totalMilliseconds >= 0 &&
      totalMilliseconds <= 28800000 &&
      usuarioFound.idPerfilU == 3
    ) {
      const addSeguroSafeLinkCarga = {
        idEstadoOrigen: seguro.idEstadoOrigenCoberturaSeg,
        idEstadoDestino: seguro.idEstadoDestinoCoberturaSeg,
        idRazonSocial: process.env.ID_RAZON_SOCIAL_SAFELINK,
        idBeneficiario: beneficiarioFound.idBeneficiarioSafeLink,
        idTipoCambioFuturo: getTipoCambioSafeLink.data.data.id,
        idModalidad: seguro.idTransporteSeg,
        idAtributoMarine: idAtributoMarineCarga,
        idMoneda: 1,
        idTipoBienes: seguro.isMalEstadoMercanciaSeg, //1
        idUbicacionesBienes: seguro.idUbicacionBienesSeg,
        sumaAsegurada: Number(costoMercanciaMxnVar),
        deducible: false,
        redondo: null,
        ciudadOrigen: seguro.municipioOrigenCoberturaSeg,
        ciudadDestino: seguro.municipioDestinoCoberturaSeg,
        fechaInicioCobertura: seguro.fechaCoberturaSeg,
        fechaFinCobertura: seguro.fechaLlegadaSeg,
        haveRc: null,
        idCommodity: seguro.idComoditySeg,
        descripcionCarga: seguro.mercanciaSeg,
        idPuertoAeropuertoOrigen: seguro.idPuertoCargaSeg,
        idPuertoAeropuertoDestino: seguro.idPuertoDescargaSeg,
        idBuque: seguro.idBuqueSeg,
        numViaje: seguro.numViajeBuqueSeg,
        idEstadoDestinoRedondo: null,
        ciudadDestinoRedondo: null,
        porcentajeIncrementable: seguro.incrementalSeg,
        mysafelink: process.env.ID_MY_SAFELINK,
        datosAdicionales: seguro.observacionSeg,
        ruta: seguro.rutaViajeSeg,
        referencias: seguro.numGuiaSeg,
        ventaClienteFinal: null,
      };

      try {
        //MANDAMOS DATOS PARA AGREGAR LA SOLICITUD DE CARGA
        responseSafeLinkCarga = await httpProveedor.post(
          `${process.env.URL_API_SAFELINK}/genDraft`,
          addSeguroSafeLinkCarga,
          {
            headers: {
              'Content-Type': 'application/json',
              'x-api-key': `${process.env.API_KEY_PRUEBAS_SAFELINK}`,
              Authorization: `Bearer ${tokenSafelink}`,
            },
          },
        );
      } catch (error) {
        this.throwErrorService.throwErrorService(
          'Obtenemos datos de safelink',
          error,
          HttpStatus.UNAUTHORIZED,
        );
      }

      //SI SE ASEGURA EL CONTENEDOR
      if (seguro.isContenedorAseguradoSeg) {
        sumaAseguradaContenedorUno =
          Number(seguro.sumaAseguradaContenedorUnoSeg) *
          Number(tipoCambioMxnVar);

        //OBTENEMOS EL ATRIBUTO MARINE DE SAFELINK DE CONTENEDOR UNO
        const idAtributoMarineContenedorUno: number =
          await this.getAtributoMarineSafelinkContenedor(
            Number(seguro.idTipoContenedorUnoSeg),
            sumaAseguradaContenedorUno,
            seguro,
            tokenSafelink,
            beneficiarioFound.idBeneficiarioSafeLink,
          );

        const addSeguroSafeLinkContenedorUno = {
          idEstadoOrigen: seguro.idEstadoOrigenCoberturaSeg,
          idEstadoDestino: seguro.idEstadoDestinoCoberturaSeg,
          idRazonSocial: process.env.ID_RAZON_SOCIAL_SAFELINK,
          idBeneficiario: beneficiarioFound.idBeneficiarioSafeLink,
          idTipoCambioFuturo: getTipoCambioSafeLink.data.data.id,
          idModalidad: seguro.idTransporteSeg,
          idAtributoMarine: idAtributoMarineContenedorUno,
          idMoneda: 1,
          idUbicacionesBienes: seguro.idUbicacionBienesSeg,
          sumaAsegurada: sumaAseguradaContenedorUno,
          deducible: false,
          redondo: Boolean(seguro.isRedondoSeg),
          ciudadOrigen: seguro.municipioOrigenCoberturaSeg,
          ciudadDestino: seguro.municipioDestinoCoberturaSeg,
          fechaInicioCobertura: seguro.fechaCoberturaSeg,
          fechaFinCobertura: seguro.fechaLlegadaSeg,
          idTipoContenedor: Number(seguro.idTipoContenedorUnoSeg),
          idTamanioContenedor: seguro.idTamanoContenedorUnoSeg,
          numContenedor: seguro.numContenedorUnoSeg,
          idPuertoAeropuertoOrigen: seguro.idPuertoCargaSeg,
          idPuertoAeropuertoDestino: seguro.idPuertoDescargaSeg,
          idBuque: seguro.idBuqueSeg,
          numViaje: seguro.numViajeBuqueSeg,
          idEstadoDestinoRedondo: Boolean(seguro.isRedondoSeg)
            ? seguro.idEstadoDestinoRedondoSeg
            : null,
          ciudadDestinoRedondo: Boolean(seguro.isRedondoSeg)
            ? seguro.municipioDestinoRedondoSeg
            : null,
          datosAdicionales: seguro.observacionSeg,
          ruta: seguro.rutaViajeSeg,
          referencias: seguro.numGuiaSeg,
          ventaClienteFinal: null,
        };

        try {
          //MANDAMOS DATOS PARA AGREGAR LA SOLICITUD CONTENEDOR UNO
          responseSafeLinkContenedorUno = await httpProveedor.post(
            `${process.env.URL_API_SAFELINK}/genDraft`,
            addSeguroSafeLinkContenedorUno,
            {
              headers: {
                'Content-Type': 'application/json',
                'x-api-key': `${process.env.API_KEY_PRUEBAS_SAFELINK}`,
                Authorization: `Bearer ${tokenSafelink}`,
              },
            },
          );
        } catch (error) {
          this.throwErrorService.throwErrorService(
            'Obtenemos datos de safelink',
            error,
            HttpStatus.UNAUTHORIZED,
          );
        }

        //SI HAY DOS REMOLQUES
        if (seguro.isRemolqueFullSeg) {
          sumaAseguradaContenedorDos =
            Number(seguro.sumaAseguradaContenedorDosSeg) *
            Number(tipoCambioMxnVar);

          //OBTENEMOS EL ATRIBUTO MARINE DE SAFELINK DE CONTENEDOR DOS
          const idAtributoMarineContenedorDos: number =
            await this.getAtributoMarineSafelinkContenedor(
              Number(seguro.idTipoContenedorDosSeg),
              sumaAseguradaContenedorDos,
              seguro,
              tokenSafelink,
              beneficiarioFound.idBeneficiarioSafeLink,
            );

          const addSeguroSafeLinkContenedorDos = {
            idEstadoOrigen: seguro.idEstadoOrigenCoberturaSeg,
            idEstadoDestino: seguro.idEstadoDestinoCoberturaSeg,
            idRazonSocial: process.env.ID_RAZON_SOCIAL_SAFELINK,
            idBeneficiario: beneficiarioFound.idBeneficiarioSafeLink,
            idTipoCambioFuturo: getTipoCambioSafeLink.data.data.id,
            idModalidad: seguro.idTransporteSeg,
            idAtributoMarine: idAtributoMarineContenedorDos,
            idMoneda: 1,
            idUbicacionesBienes: seguro.idUbicacionBienesSeg,
            sumaAsegurada: sumaAseguradaContenedorDos,
            deducible: false,
            redondo: Boolean(seguro.isRedondoSeg),
            ciudadOrigen: seguro.municipioOrigenCoberturaSeg,
            ciudadDestino: seguro.municipioDestinoCoberturaSeg,
            fechaInicioCobertura: seguro.fechaCoberturaSeg,
            fechaFinCobertura: seguro.fechaLlegadaSeg,
            idTipoContenedor: Number(seguro.idTipoContenedorDosSeg),
            idTamanioContenedor: seguro.idTamanoContenedorDosSeg,
            numContenedor: seguro.numContenedorDosSeg,
            idPuertoAeropuertoOrigen: seguro.idPuertoCargaSeg,
            idPuertoAeropuertoDestino: seguro.idPuertoDescargaSeg,
            idBuque: seguro.idBuqueSeg,
            numViaje: seguro.numViajeBuqueSeg,
            idEstadoDestinoRedondo: Boolean(seguro.isRedondoSeg)
              ? seguro.idEstadoDestinoRedondoSeg
              : null,
            ciudadDestinoRedondo: Boolean(seguro.isRedondoSeg)
              ? seguro.municipioDestinoRedondoSeg
              : null,
            datosAdicionales: seguro.observacionSeg,
            ruta: seguro.rutaViajeSeg,
            referencias: seguro.numGuiaSeg,
            ventaClienteFinal: null,
          };

          try {
            //MANDAMOS DATOS PARA AGREGAR LA SOLICITUD CONTENEDOR DOS
            responseSafeLinkContenedorDos = await httpProveedor.post(
              `${process.env.URL_API_SAFELINK}/genDraft`,
              addSeguroSafeLinkContenedorDos,
              {
                headers: {
                  'Content-Type': 'application/json',
                  'x-api-key': `${process.env.API_KEY_PRUEBAS_SAFELINK}`,
                  Authorization: `Bearer ${tokenSafelink}`,
                },
              },
            );
          } catch (error) {
            this.throwErrorService.throwErrorService(
              'Obtenemos datos de safelink',
              error,
              HttpStatus.UNAUTHORIZED,
            );
          }
        }
      }
    }

    //VERIFICAMOS SI LA SOLICITUD NECESITA MONITOREO ESPECIALIZADO
    const isMonitoreoEspecializadoSeg =
      await this.calcularMonitoreoEspecializado(
        seguro.idComoditySeg,
        seguro.idTransportistaSeg,
        costoMercanciaMxnVar,
        tipoCambioMxnVar,
      );

    seguroSave = {
      idProveedorSeg: seguro.idProveedorSeg,
      idClienteBaseSeg: seguro.idClienteBaseSeg,
      idBeneficiarioSeg: seguro.idBeneficiarioSeg,
      nomBeneficiarioDosSeg: seguro.nomBeneficiarioDosSeg,
      numGuiaSeg: seguro.numGuiaSeg,
      idTipoContenedorUnoSeg: seguro.idTipoContenedorUnoSeg,
      idTipoContenedorDosSeg: seguro.idTipoContenedorDosSeg,
      isRemolqueFullSeg: Boolean(seguro.isRemolqueFullSeg),
      fechaCoberturaSeg: seguro.fechaCoberturaSeg,
      horaCoberturaSeg: seguro.horaCoberturaSeg,
      fechaLlegadaSeg: seguro.fechaLlegadaSeg,
      numContenedorUnoSeg: seguro.numContenedorUnoSeg,
      idTamanoContenedorUnoSeg: seguro.idTamanoContenedorUnoSeg,
      idSumaAseguradaContenedorUnoSeg: seguro.idSumaAseguradaContenedorUnoSeg,
      sumaAseguradaContenedorUnoSeg: seguro.sumaAseguradaContenedorUnoSeg,
      numContenedorDosSeg: seguro.numContenedorDosSeg,
      idTamanoContenedorDosSeg: seguro.idTamanoContenedorDosSeg,
      idSumaAseguradaContenedorDosSeg: seguro.idSumaAseguradaContenedorDosSeg,
      sumaAseguradaContenedorDosSeg: seguro.sumaAseguradaContenedorDosSeg,
      idTransportistaSeg: seguro.idTransportistaSeg,
      idLineaTransporteSeg: seguro.idLineaTransporteSeg,
      idVehiculoSeg: seguro.idVehiculoSeg,
      placasSeg: seguro.placasSeg,
      marcaSeg: seguro.marcaSeg,
      serieSeg: seguro.serieSeg,
      colorSeg: seguro.colorSeg,
      modeloSeg: seguro.modeloSeg,
      motorSeg: seguro.motorSeg,
      nomChoferSeg: seguro.nomChoferSeg,
      idTransporteSeg: seguro.idTransporteSeg,
      idBuqueSeg: seguro.idBuqueSeg,
      numViajeBuqueSeg: seguro.numViajeBuqueSeg,
      idEmbarqueSeg: seguro.idEmbarqueSeg,
      isGpsSeg: Boolean(seguro.isGpsSeg),
      isMalEstadoMercanciaSeg: Boolean(seguro.isMalEstadoMercanciaSeg),
      isContinuidadTransitoSeg: Boolean(seguro.isContinuidadTransitoSeg),
      idTrasladoSeg: seguro.idTrasladoSeg,
      idPaisOrigenSeg: seguro.idPaisOrigenSeg,
      idPaisOrigenCoberturaSeg: seguro.idPaisOrigenCoberturaSeg,
      idPaisDestinoCoberturaSeg: seguro.idPaisDestinoCoberturaSeg,
      idEstadoOrigenCoberturaSeg: seguro.idEstadoOrigenCoberturaSeg,
      idEstadoDestinoCoberturaSeg: seguro.idEstadoDestinoCoberturaSeg,
      municipioOrigenCoberturaSeg: seguro.municipioOrigenCoberturaSeg,
      municipioDestinoCoberturaSeg: seguro.municipioDestinoCoberturaSeg,
      isRedondoSeg: Boolean(seguro.isRedondoSeg),
      idPaisDestinoRedondoSeg: Boolean(seguro.isRedondoSeg)
        ? seguro.idPaisDestinoRedondoSeg
        : null,
      idEstadoDestinoRedondoSeg: Boolean(seguro.isRedondoSeg)
        ? seguro.idEstadoDestinoRedondoSeg
        : null,
      municipioDestinoRedondoSeg: Boolean(seguro.isRedondoSeg)
        ? seguro.municipioDestinoRedondoSeg
        : null,
      idUbicacionBienesSeg: seguro.idUbicacionBienesSeg,
      idPuertoCargaSeg: seguro.idPuertoCargaSeg,
      idPuertoDescargaSeg: seguro.idPuertoDescargaSeg,
      rutaViajeSeg: seguro.rutaViajeSeg,
      mercanciaSeg: seguro.mercanciaSeg,
      idComoditySeg: seguro.idComoditySeg,
      isCargaSobredimensionadaSeg: Boolean(seguro.isCargaSobredimensionadaSeg),
      isContenedorAseguradoSeg: Boolean(seguro.isContenedorAseguradoSeg),
      idEmpaqueSeg: seguro.idEmpaqueSeg,
      idMonedaSeg: 1,
      costoMercanciaSeg: seguro.costoMercanciaSeg,
      costoMercanciaMxnSeg: seguro.costoMercanciaMxnSeg,
      incrementalSeg: seguro.incrementalSeg,
      observacionSeg: seguro.observacionSeg,
      idClienteSeg: seguro.idClienteSeg,
      idDomicilioClienteSeg: seguro.idDomicilioClienteSeg,
      idTipoSolicitudSeg: idOficinaProducto,
      idUsuarioSeg: seguro.idUsuarioSeg,
      idEstatusSeg: responseSafeLinkCarga?.data.data.id ? 1 : 0,
      ivaAsignadoSeg: seguro.ivaAsignadoSeg,
      cuotaAsignadaClienteSeg: seguro.cuotaAsignadaClienteSeg,
      idCarreteraSeg: seguro.idCarreteraSeg,

      isMonitoreoEspecializadoSeg: isMonitoreoEspecializadoSeg,

      //SAFELINK
      tipoCambioMxnSeg: tipoCambioMxnVar,
      idSeguroSafelinkSeg: responseSafeLinkCarga?.data.data.id || null,
      numOperacionSafelinkSeg:
        responseSafeLinkCarga?.data.data.no_operacion || null,
      numSeguridadSafelinkSeg:
        responseSafeLinkCarga?.data.data.no_seguridad || null,

      //CONDICIONES DE POLIZA
      condicionObligatoriaSafelinkSeg: condicionObligatoriaSafelinkSeg,
      transporteBuqueSafelinkSeg: transporteBuqueSafelinkSeg,
      rutasProgramadasSafelinkSeg: rutasProgramadasSafelinkSeg,
      caminosCuotaSafelinkSeg: caminosCuotaSafelinkSeg,
      telefonosCelularesSafelinkSeg: telefonosCelularesSafelinkSeg,
      sellosCandadosSafelinkSeg: sellosCandadosSafelinkSeg,
      revisionExhaustivaSafelinkSeg: revisionExhaustivaSafelinkSeg,
      dimensionesCapacidadSafelinkSeg: dimensionesCapacidadSafelinkSeg,
      estadiaSafelinkSeg: estadiaSafelinkSeg,
      sistemasMonitoreoSafelinkSeg: sistemasMonitoreoSafelinkSeg,
      monitoreoGpsSafelinkSeg: monitoreoGpsSafelinkSeg,
      textoDefaultSafelinkSeg: textoDefaultSafelinkSeg,

      subtotalProveedorSeg:
        responseSafeLinkCarga?.data.data.totalOperacion.subTotal || null,
      ivaTotalProveedorSeg:
        responseSafeLinkCarga?.data.data.totalOperacion.montoIva || null,
      totalProveedorSeg:
        responseSafeLinkCarga?.data.data.totalOperacion.importe || null,
    };

    //SI SE ASEGURA EL CONTENEDOR
    if (seguro.isContenedorAseguradoSeg) {
      const sumaAseguradaContenedorUnoAtributoMarine =
        seguro.sumaAseguradaContenedorUnoSeg * tipoCambioMxnVar;

      //OBTENEMOS EL ATRIBUTO MARINE DEL CONTENEDOR DE SAFELINK
      const idAtributoMarineContenedor =
        await this.getAtributoMarineSafelinkContenedor(
          seguro.idTipoContenedorUnoSeg,
          sumaAseguradaContenedorUnoAtributoMarine,
          seguro,
          tokenSafelink,
          beneficiarioFound.idBeneficiarioSafeLink,
        );

      //OBTENEMOS LAS CONDICIONES DE LA POLIZA
      const {
        condicionObligatoriaSafelinkSeg,
        transporteBuqueSafelinkSeg,
        rutasProgramadasSafelinkSeg,
        caminosCuotaSafelinkSeg,
        telefonosCelularesSafelinkSeg,
        sellosCandadosSafelinkSeg,
        revisionExhaustivaSafelinkSeg,
        dimensionesCapacidadSafelinkSeg,
        estadiaSafelinkSeg,
        sistemasMonitoreoSafelinkSeg,
        monitoreoGpsSafelinkSeg,
        textoDefaultSafelinkSeg,
      } = await this.getCondicionesPolizaSafelink(
        idAtributoMarineContenedor,
        seguro.idEstadoOrigenCoberturaSeg,
        seguro.idEstadoDestinoCoberturaSeg,
        seguro.idComoditySeg,
        tokenSafelink,
        18018,
      );

      const addSeguroContenedorUno = {
        idProveedorSeg: seguro.idProveedorSeg,
        idClienteBaseSeg: seguro.idClienteBaseSeg,
        idBeneficiarioSeg: seguro.idBeneficiarioSeg,
        nomBeneficiarioDosSeg: seguro.nomBeneficiarioDosSeg,
        numGuiaSeg: seguro.numGuiaSeg,
        idTipoContenedorUnoSeg: seguro.idTipoContenedorUnoSeg,
        numContenedorUnoSeg: seguro.numContenedorUnoSeg,
        idTamanoContenedorUnoSeg: seguro.idTamanoContenedorUnoSeg,
        idSumaAseguradaContenedorUnoSeg: seguro.idSumaAseguradaContenedorUnoSeg,
        sumaAseguradaContenedorUnoSeg: seguro.sumaAseguradaContenedorUnoSeg,
        idMonedaSeg: 2,
        isGpsSeg: false,
        isMalEstadoMercanciaSeg: false,
        isContinuidadTransitoSeg: false,
        fechaCoberturaSeg: seguro.fechaCoberturaSeg,
        horaCoberturaSeg: seguro.horaCoberturaSeg,
        fechaLlegadaSeg: seguro.fechaLlegadaSeg,
        idCarreteraSeg: seguro.idCarreteraSeg,
        idPaisOrigenCoberturaSeg: seguro.idPaisOrigenCoberturaSeg,
        idPaisDestinoCoberturaSeg: seguro.idPaisDestinoCoberturaSeg,
        idEstadoOrigenCoberturaSeg: seguro.idEstadoOrigenCoberturaSeg,
        idEstadoDestinoCoberturaSeg: seguro.idEstadoDestinoCoberturaSeg,
        municipioOrigenCoberturaSeg: seguro.municipioOrigenCoberturaSeg,
        municipioDestinoCoberturaSeg: seguro.municipioDestinoCoberturaSeg,
        isRedondoSeg: Boolean(seguro.isRedondoSeg),
        idPaisDestinoRedondoSeg: seguro.idPaisDestinoRedondoSeg,
        idEstadoDestinoRedondoSeg: seguro.idEstadoDestinoRedondoSeg,
        municipioDestinoRedondoSeg: seguro.municipioDestinoRedondoSeg,
        rutaViajeSeg: seguro.rutaViajeSeg,
        isCargaSobredimensionadaSeg: false,
        isContenedorAseguradoSeg: true,
        isRemolqueFullSeg: false,
        idTransporteSeg: seguro.idTransporteSeg,
        idBuqueSeg: seguro.idBuqueSeg,
        numViajeBuqueSeg: seguro.numViajeBuqueSeg,
        idUbicacionBienesSeg: seguro.idUbicacionBienesSeg,
        idPuertoCargaSeg: seguro.idPuertoCargaSeg,
        idPuertoDescargaSeg: seguro.idPuertoDescargaSeg,
        observacionSeg: seguro.observacionSeg,
        idClienteSeg: seguro.idClienteSeg,
        idDomicilioClienteSeg: seguro.idDomicilioClienteSeg,
        idTipoSolicitudSeg: 18018,
        idUsuarioSeg: seguro.idUsuarioSeg,
        idEstatusSeg: responseSafeLinkContenedorUno?.data.data.id ? 1 : 0,
        ivaAsignadoSeg: Number(empresaFound.cuotaIvaE),

        //SAFELINK
        tipoCambioMxnSeg: tipoCambioMxnVar,
        idSeguroSafelinkSeg:
          responseSafeLinkContenedorUno?.data.data.id || null,
        numOperacionSafelinkSeg:
          responseSafeLinkContenedorUno?.data.data.no_operacion || null,
        numSeguridadSafelinkSeg:
          responseSafeLinkContenedorUno?.data.data.no_seguridad || null,

        //CONDICIONES DE POLIZA
        condicionObligatoriaSafelinkSeg: condicionObligatoriaSafelinkSeg,
        transporteBuqueSafelinkSeg: transporteBuqueSafelinkSeg,
        rutasProgramadasSafelinkSeg: rutasProgramadasSafelinkSeg,
        caminosCuotaSafelinkSeg: caminosCuotaSafelinkSeg,
        telefonosCelularesSafelinkSeg: telefonosCelularesSafelinkSeg,
        sellosCandadosSafelinkSeg: sellosCandadosSafelinkSeg,
        revisionExhaustivaSafelinkSeg: revisionExhaustivaSafelinkSeg,
        dimensionesCapacidadSafelinkSeg: dimensionesCapacidadSafelinkSeg,
        estadiaSafelinkSeg: estadiaSafelinkSeg,
        sistemasMonitoreoSafelinkSeg: sistemasMonitoreoSafelinkSeg,
        monitoreoGpsSafelinkSeg: monitoreoGpsSafelinkSeg,
        textoDefaultSafelinkSeg: textoDefaultSafelinkSeg,

        subtotalProveedorSeg:
          responseSafeLinkContenedorUno?.data.data.totalOperacion.subTotal ||
          null,
        ivaTotalProveedorSeg:
          responseSafeLinkContenedorUno?.data.data.totalOperacion.montoIva ||
          null,
        totalProveedorSeg:
          responseSafeLinkContenedorUno?.data.data.totalOperacion.importe ||
          null,
      };

      //OBTENEMOS LOS DATOS RESTANTES DEL CONTENEDOR
      const seguroContenedorUno = await this.procesoContenedor(
        addSeguroContenedorUno,
        empresaFound,
      );

      //GUARDAMOS LA SOLICITUD DE SEGURO
      const seguroSaveContenedorUno = await this.createSeguro(
        seguroContenedorUno,
        idUsuarioReq,
      );

      if (!seguroSaveContenedorUno) {
        throw new HttpException(
          'Error al registrar el seguro',
          HttpStatus.SERVICE_UNAVAILABLE,
        ); //codigo 503
      }

      //SI HAY DOS REMOLQUES
      if (seguro.isRemolqueFullSeg) {
        //EL SEGUNDO REMOLQUE USA LOS DATOS DEL CONTENEDOR DOS (ANTES TOMABA LOS DEL CONTENEDOR UNO)
        const sumaAseguradaContenedorDosAtributoMarine =
          seguro.sumaAseguradaContenedorDosSeg * tipoCambioMxnVar;

        //OBTENEMOS EL ATRIBUTO MARINE DEL CONTENEDOR DE SAFELINK
        const idAtributoMarineContenedor =
          await this.getAtributoMarineSafelinkContenedor(
            seguro.idTipoContenedorDosSeg,
            sumaAseguradaContenedorDosAtributoMarine,
            seguro,
            tokenSafelink,
            beneficiarioFound.idBeneficiarioSafeLink,
          );

        //OBTENEMOS LAS CONDICIONES DE LA POLIZA
        const {
          condicionObligatoriaSafelinkSeg,
          transporteBuqueSafelinkSeg,
          rutasProgramadasSafelinkSeg,
          caminosCuotaSafelinkSeg,
          telefonosCelularesSafelinkSeg,
          sellosCandadosSafelinkSeg,
          revisionExhaustivaSafelinkSeg,
          dimensionesCapacidadSafelinkSeg,
          estadiaSafelinkSeg,
          sistemasMonitoreoSafelinkSeg,
          monitoreoGpsSafelinkSeg,
          textoDefaultSafelinkSeg,
        } = await this.getCondicionesPolizaSafelink(
          idAtributoMarineContenedor,
          seguro.idEstadoOrigenCoberturaSeg,
          seguro.idEstadoDestinoCoberturaSeg,
          seguro.idComoditySeg,
          tokenSafelink,
          18018,
        );

        const addSeguroContenedorDos = {
          idProveedorSeg: seguro.idProveedorSeg,
          idClienteBaseSeg: seguro.idClienteBaseSeg,
          idBeneficiarioSeg: seguro.idBeneficiarioSeg,
          nomBeneficiarioDosSeg: seguro.nomBeneficiarioDosSeg,
          numGuiaSeg: seguro.numGuiaSeg,
          idTipoContenedorUnoSeg: seguro.idTipoContenedorDosSeg,
          numContenedorUnoSeg: seguro.numContenedorDosSeg,
          idTamanoContenedorUnoSeg: seguro.idTamanoContenedorDosSeg,
          idSumaAseguradaContenedorUnoSeg:
            seguro.idSumaAseguradaContenedorDosSeg,
          sumaAseguradaContenedorUnoSeg: seguro.sumaAseguradaContenedorDosSeg,
          idMonedaSeg: 2,
          isGpsSeg: false,
          isMalEstadoMercanciaSeg: false,
          isContinuidadTransitoSeg: false,
          fechaCoberturaSeg: seguro.fechaCoberturaSeg,
          horaCoberturaSeg: seguro.horaCoberturaSeg,
          fechaLlegadaSeg: seguro.fechaLlegadaSeg,
          idCarreteraSeg: seguro.idCarreteraSeg,
          idPaisOrigenCoberturaSeg: seguro.idPaisOrigenCoberturaSeg,
          idPaisDestinoCoberturaSeg: seguro.idPaisDestinoCoberturaSeg,
          idEstadoOrigenCoberturaSeg: seguro.idEstadoOrigenCoberturaSeg,
          idEstadoDestinoCoberturaSeg: seguro.idEstadoDestinoCoberturaSeg,
          municipioOrigenCoberturaSeg: seguro.municipioOrigenCoberturaSeg,
          municipioDestinoCoberturaSeg: seguro.municipioDestinoCoberturaSeg,
          isRedondoSeg: Boolean(seguro.isRedondoSeg),
          idPaisDestinoRedondoSeg: seguro.idPaisDestinoRedondoSeg,
          idEstadoDestinoRedondoSeg: seguro.idEstadoDestinoRedondoSeg,
          municipioDestinoRedondoSeg: seguro.municipioDestinoRedondoSeg,
          rutaViajeSeg: seguro.rutaViajeSeg,
          isCargaSobredimensionadaSeg: false,
          isContenedorAseguradoSeg: true,
          isRemolqueFullSeg: false,
          idTransporteSeg: seguro.idTransporteSeg,
          idBuqueSeg: seguro.idBuqueSeg,
          numViajeBuqueSeg: seguro.numViajeBuqueSeg,
          idUbicacionBienesSeg: seguro.idUbicacionBienesSeg,
          idPuertoCargaSeg: seguro.idPuertoCargaSeg,
          idPuertoDescargaSeg: seguro.idPuertoDescargaSeg,
          observacionSeg: seguro.observacionSeg,
          idClienteSeg: seguro.idClienteSeg,
          idDomicilioClienteSeg: seguro.idDomicilioClienteSeg,
          idTipoSolicitudSeg: 18018,
          idUsuarioSeg: seguro.idUsuarioSeg,
          idEstatusSeg: responseSafeLinkContenedorDos?.data.data.id ? 1 : 0,
          ivaAsignadoSeg: Number(empresaFound.cuotaIvaE),

          //SAFELINK
          tipoCambioMxnSeg: tipoCambioMxnVar,
          idSeguroSafelinkSeg:
            responseSafeLinkContenedorDos?.data.data.id || null,
          numOperacionSafelinkSeg:
            responseSafeLinkContenedorDos?.data.data.no_operacion || null,
          numSeguridadSafelinkSeg:
            responseSafeLinkContenedorDos?.data.data.no_seguridad || null,

          //CONDICIONES DE POLIZA
          condicionObligatoriaSafelinkSeg: condicionObligatoriaSafelinkSeg,
          transporteBuqueSafelinkSeg: transporteBuqueSafelinkSeg,
          rutasProgramadasSafelinkSeg: rutasProgramadasSafelinkSeg,
          caminosCuotaSafelinkSeg: caminosCuotaSafelinkSeg,
          telefonosCelularesSafelinkSeg: telefonosCelularesSafelinkSeg,
          sellosCandadosSafelinkSeg: sellosCandadosSafelinkSeg,
          revisionExhaustivaSafelinkSeg: revisionExhaustivaSafelinkSeg,
          dimensionesCapacidadSafelinkSeg: dimensionesCapacidadSafelinkSeg,
          estadiaSafelinkSeg: estadiaSafelinkSeg,
          sistemasMonitoreoSafelinkSeg: sistemasMonitoreoSafelinkSeg,
          monitoreoGpsSafelinkSeg: monitoreoGpsSafelinkSeg,
          textoDefaultSafelinkSeg: textoDefaultSafelinkSeg,

          subtotalProveedorSeg:
            responseSafeLinkContenedorDos?.data.data.totalOperacion.subTotal ||
            null,
          ivaTotalProveedorSeg:
            responseSafeLinkContenedorDos?.data.data.totalOperacion.montoIva ||
            null,
          totalProveedorSeg:
            responseSafeLinkContenedorDos?.data.data.totalOperacion.importe ||
            null,
        };

        //OBTENEMOS LOS DATOS RESTANTES DEL CONTENEDOR
        const seguroContenedorDos = await this.procesoContenedor(
          addSeguroContenedorDos,
          empresaFound,
        );

        //GUARDAMOS LA SOLICITUD DE SEGURO
        const seguroSaveContenedorDos = await this.createSeguro(
          seguroContenedorDos,
          idUsuarioReq,
        );

        if (!seguroSaveContenedorDos) {
          throw new HttpException(
            'Error al registrar el seguro',
            HttpStatus.SERVICE_UNAVAILABLE,
          ); //codigo 503
        }
      }
    }

    //GUARDAMOS LA SOLICITUD DE SEGURO
    const idSeguro = await this.createSeguro(seguroSave, idUsuarioReq);

    const seguroSendMail = await this.findOne(idSeguro);

    return seguroSendMail;
  }

  async createContenedor(seguros: CreateSegurosDto[], idUsuarioReq: number) {
    //VAL-01: SE REVISAN TODOS ANTES DE CREAR EL PRIMERO, PARA NO DEJAR UN ALTA A MEDIAS POR UN CONTENEDOR MAL CAPTURADO
    await this.validarCaptura(seguros, true);

    let seguroSave: any;
    let tipoCambioMxnVar: number | null = null;

    //OBTENEMOS LA FECHA DE HOY EN FORMATO AAAA/MM/DD
    const today = this.getFechaHoy();

    //OBTENEMOS LA HORA EN FORMATO HH:MM:SS
    const hora = this.getHora();

    //OBTENEMOS EL TOTAL DE MILISEGUNDOS
    const [hoursIni, minutesIni] = hora.split(':').map(Number);
    const totalMilliseconds = hoursIni * 3600000 + minutesIni * 60000;

    for (const seguro of seguros) {
      //ASIGNAMOS EL USUARIO QUE CAPTURO LA SOLICITUD
      seguro.idUsuarioSeg = idUsuarioReq;

      //OBTENEMOS LOS DATOS DEL USUARIO
      const usuarioFound = await this.usuarioRepository.findOneBy({
        idUsuario: idUsuarioReq,
      });

      if (!usuarioFound) {
        throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
      }

      //OBTENEMOS EL TOKEN DE SAFELINK
      const tokenSafelink =
        await this.getTokenSafeLinkService.getTokenSafeLink(usuarioFound);

      let getTipoCambioSafeLink: any;
      try {
        getTipoCambioSafeLink = await httpProveedor.get(
          `${process.env.URL_API_SAFELINK}/getTipoCambio/date/${today}`,
          {
            headers: {
              'Content-Type': 'application/json',
              'x-api-key': `${process.env.API_KEY_SAFELINK}`,
              Authorization: `Bearer ${tokenSafelink}`,
            },
          },
        );
      } catch (error) {
        this.throwErrorService.throwErrorService(
          'Obtenemos el tipo de cambio de safelink',
          error,
          HttpStatus.UNAUTHORIZED,
        );
      }

      tipoCambioMxnVar = Number(getTipoCambioSafeLink.data.data.tipo_cambio);

      //OBTENEMOS EL ASEGURADO
      const aseguradoFound = await this.aseguradoMerRepository.findOneBy({
        isDefaultA: true,
      });

      if (!aseguradoFound) {
        throw new HttpException(
          'Asegurado no encontrado',
          HttpStatus.NOT_FOUND,
        );
      }

      seguro.idProveedorSeg = aseguradoFound.idAsegurado;

      //VAMOS A VER QUE TIPO DE SEGURO SE LE VA A ASIGNAR DEPENDIENDO DE LOS DATOS CAPTURADOS
      //OBTENEMOS LOS DATOS DEL CLIENTE
      const clienteFound = await this.clienteRepository.findOneBy({
        idCliente: seguro.idClienteSeg,
      });

      if (!clienteFound) {
        throw new HttpException('Cliente no encontrado', HttpStatus.NOT_FOUND);
      }

      //OBTENEMOS LOS DATOS DE LA EMPRESA
      const empresaFound = await this.empresaRepository.findOneBy({
        idEmpresa: 1,
      });

      if (!empresaFound) {
        throw new HttpException('Empresa no encontrada', HttpStatus.NOT_FOUND);
      }

      //ASIGNAMOS EL IVA CON EL QUE SE VA A TRABAJAR
      seguro.ivaAsignadoSeg = Number(empresaFound.cuotaIvaE);

      //OBTENEMOS LOS DATOS DEL BENEFICIARIO
      const beneficiarioFound = await this.beneficiarioRepository.findOneBy({
        idBeneficiario: seguro.idBeneficiarioSeg,
      });

      if (!beneficiarioFound) {
        throw new HttpException(
          'Beneficiario no encontrado',
          HttpStatus.NOT_FOUND,
        );
      }

      let responseSafeLinkContenedor: any, sumaAseguradaContenedor: number;

      //OBTENEMOS LA SUMA ASEGURADA EM MXN
      sumaAseguradaContenedor =
        seguro.sumaAseguradaContenedorUnoSeg * tipoCambioMxnVar;

      //OBTENEMOS EL ATRIBUTO MARINE DEL CONTENEDOR DE SAFELINK
      const idAtributoMarineContenedor =
        await this.getAtributoMarineSafelinkContenedor(
          seguro.idTipoContenedorUnoSeg,
          sumaAseguradaContenedor,
          seguro,
          tokenSafelink,
          beneficiarioFound.idBeneficiarioSafeLink,
        );

      //OBTENEMOS LAS CONDICIONES DE LA POLIZA
      const {
        condicionObligatoriaSafelinkSeg,
        transporteBuqueSafelinkSeg,
        rutasProgramadasSafelinkSeg,
        caminosCuotaSafelinkSeg,
        telefonosCelularesSafelinkSeg,
        sellosCandadosSafelinkSeg,
        revisionExhaustivaSafelinkSeg,
        dimensionesCapacidadSafelinkSeg,
        estadiaSafelinkSeg,
        sistemasMonitoreoSafelinkSeg,
        monitoreoGpsSafelinkSeg,
        textoDefaultSafelinkSeg,
      } = await this.getCondicionesPolizaSafelink(
        idAtributoMarineContenedor,
        seguro.idEstadoOrigenCoberturaSeg,
        seguro.idEstadoDestinoCoberturaSeg,
        seguro.idComoditySeg,
        tokenSafelink,
        seguro.idTipoSolicitudSeg,
      );

      //SI ESTA DENTRO DEL TIEMPO NO LABORAL DE SAC
      if (
        totalMilliseconds >= 0 &&
        totalMilliseconds <= 28800000 &&
        usuarioFound.idPerfilU == 3
      ) {
        const addSeguroSafeLink = {
          idEstadoOrigen: seguro.idEstadoOrigenCoberturaSeg,
          idEstadoDestino: seguro.idEstadoDestinoCoberturaSeg,
          idRazonSocial: process.env.ID_RAZON_SOCIAL_SAFELINK,
          idBeneficiario: beneficiarioFound.idBeneficiarioSafeLink,
          idTipoCambioFuturo: getTipoCambioSafeLink.data.data.id,
          idModalidad: seguro.idTransporteSeg,
          idAtributoMarine: idAtributoMarineContenedor,
          idMoneda: 1,
          idUbicacionesBienes: seguro.idUbicacionBienesSeg,
          sumaAsegurada: sumaAseguradaContenedor,
          deducible: false,
          redondo: Boolean(seguro.isRedondoSeg),
          ciudadOrigen: seguro.municipioOrigenCoberturaSeg,
          ciudadDestino: seguro.municipioDestinoCoberturaSeg,
          fechaInicioCobertura: seguro.fechaCoberturaSeg,
          fechaFinCobertura: seguro.fechaLlegadaSeg,
          idTipoContenedor: seguro.idTipoContenedorUnoSeg,
          idTamanioContenedor: seguro.idTamanoContenedorUnoSeg,
          numContenedor: seguro.numContenedorUnoSeg,
          idPuertoAeropuertoOrigen: seguro.idPuertoCargaSeg,
          idPuertoAeropuertoDestino: seguro.idPuertoDescargaSeg,
          idBuque: seguro.idBuqueSeg,
          numViaje: seguro.numViajeBuqueSeg,
          idEstadoDestinoRedondo: Boolean(seguro.isRedondoSeg)
            ? seguro.idEstadoDestinoRedondoSeg
            : null,
          ciudadDestinoRedondo: Boolean(seguro.isRedondoSeg)
            ? seguro.municipioDestinoRedondoSeg
            : null,
          datosAdicionales: seguro.observacionSeg,
          ruta: seguro.rutaViajeSeg,
          referencias: seguro.numGuiaSeg,
          ventaClienteFinal: null,
        };

        try {
          //MANDAMOS DATOS PARA AGREGAR LA SOLICITUD
          responseSafeLinkContenedor = await httpProveedor.post(
            `${process.env.URL_API_SAFELINK}/genDraft`,
            addSeguroSafeLink,
            {
              headers: {
                'Content-Type': 'application/json',
                'x-api-key': `${process.env.API_KEY_PRUEBAS_SAFELINK}`,
                Authorization: `Bearer ${tokenSafelink}`,
              },
            },
          );
        } catch (error) {
          this.throwErrorService.throwErrorService(
            'Obtenemos datos de safelink',
            error,
            HttpStatus.UNAUTHORIZED,
          );
        }
      }

      //OBTENEMOS LOS DATOS RESTANTES DEL CONTENEDOR
      const seguroContenedor: CreateSegurosDto = await this.procesoContenedor(
        seguro,
        empresaFound,
      );

      seguroSave = {
        idProveedorSeg: seguroContenedor.idProveedorSeg,
        idClienteBaseSeg: seguroContenedor.idClienteBaseSeg,
        idBeneficiarioSeg: seguroContenedor.idBeneficiarioSeg,
        nomBeneficiarioDosSeg: seguroContenedor.nomBeneficiarioDosSeg,
        numGuiaSeg: seguroContenedor.numGuiaSeg,
        idTipoContenedorUnoSeg: seguroContenedor.idTipoContenedorUnoSeg,
        numContenedorUnoSeg: seguroContenedor.numContenedorUnoSeg,
        idTamanoContenedorUnoSeg: seguroContenedor.idTamanoContenedorUnoSeg,
        idSumaAseguradaContenedorUnoSeg:
          seguroContenedor.idSumaAseguradaContenedorUnoSeg,
        sumaAseguradaContenedorUnoSeg:
          seguroContenedor.sumaAseguradaContenedorUnoSeg,
        idMonedaSeg: 2,
        isGpsSeg: false,
        isMalEstadoMercanciaSeg: false,
        isContinuidadTransitoSeg: false,
        fechaCoberturaSeg: seguroContenedor.fechaCoberturaSeg,
        horaCoberturaSeg: seguroContenedor.horaCoberturaSeg,
        fechaLlegadaSeg: seguroContenedor.fechaLlegadaSeg,
        idCarreteraSeg: seguroContenedor.idCarreteraSeg,
        idPaisOrigenCoberturaSeg: seguroContenedor.idPaisOrigenCoberturaSeg,
        idPaisDestinoCoberturaSeg: seguroContenedor.idPaisDestinoCoberturaSeg,
        idEstadoOrigenCoberturaSeg: seguroContenedor.idEstadoOrigenCoberturaSeg,
        idEstadoDestinoCoberturaSeg:
          seguroContenedor.idEstadoDestinoCoberturaSeg,
        municipioOrigenCoberturaSeg:
          seguroContenedor.municipioOrigenCoberturaSeg,
        municipioDestinoCoberturaSeg:
          seguroContenedor.municipioDestinoCoberturaSeg,
        isRedondoSeg: Boolean(seguroContenedor.isRedondoSeg),
        idPaisDestinoRedondoSeg: seguroContenedor.idPaisDestinoRedondoSeg,
        idEstadoDestinoRedondoSeg: seguroContenedor.idEstadoDestinoRedondoSeg,
        municipioDestinoRedondoSeg: seguroContenedor.municipioDestinoRedondoSeg,
        rutaViajeSeg: seguroContenedor.rutaViajeSeg,
        isCargaSobredimensionadaSeg: false,
        isContenedorAseguradoSeg: true,
        isRemolqueFullSeg: false,
        idTransporteSeg: seguroContenedor.idTransporteSeg,
        idBuqueSeg: seguroContenedor.idBuqueSeg,
        numViajeBuqueSeg: seguroContenedor.numViajeBuqueSeg,
        idUbicacionBienesSeg: seguroContenedor.idUbicacionBienesSeg,
        idPuertoCargaSeg: seguroContenedor.idPuertoCargaSeg,
        idPuertoDescargaSeg: seguroContenedor.idPuertoDescargaSeg,
        observacionSeg: seguroContenedor.observacionSeg,
        idClienteSeg: seguroContenedor.idClienteSeg,
        idDomicilioClienteSeg: seguroContenedor.idDomicilioClienteSeg,
        idTipoSolicitudSeg: 18018,
        idUsuarioSeg: seguroContenedor.idUsuarioSeg,
        idEstatusSeg: responseSafeLinkContenedor?.data.data.id ? 1 : 0,
        subtotalClienteSeg: seguroContenedor.subtotalClienteSeg,
        ivaAsignadoSeg: seguroContenedor.ivaAsignadoSeg,

        //SAFELINK
        tipoCambioMxnSeg: tipoCambioMxnVar,
        idSeguroSafelinkSeg: responseSafeLinkContenedor?.data.data.id || null,
        numOperacionSafelinkSeg:
          responseSafeLinkContenedor?.data.data.no_operacion || null,
        numSeguridadSafelinkSeg:
          responseSafeLinkContenedor?.data.data.no_seguridad || null,

        //CONDICIONES DE POLIZA
        condicionObligatoriaSafelinkSeg: condicionObligatoriaSafelinkSeg,
        transporteBuqueSafelinkSeg: transporteBuqueSafelinkSeg,
        rutasProgramadasSafelinkSeg: rutasProgramadasSafelinkSeg,
        caminosCuotaSafelinkSeg: caminosCuotaSafelinkSeg,
        telefonosCelularesSafelinkSeg: telefonosCelularesSafelinkSeg,
        sellosCandadosSafelinkSeg: sellosCandadosSafelinkSeg,
        revisionExhaustivaSafelinkSeg: revisionExhaustivaSafelinkSeg,
        dimensionesCapacidadSafelinkSeg: dimensionesCapacidadSafelinkSeg,
        estadiaSafelinkSeg: estadiaSafelinkSeg,
        sistemasMonitoreoSafelinkSeg: sistemasMonitoreoSafelinkSeg,
        monitoreoGpsSafelinkSeg: monitoreoGpsSafelinkSeg,
        textoDefaultSafelinkSeg: textoDefaultSafelinkSeg,

        subtotalProveedorSeg:
          responseSafeLinkContenedor?.data.data.totalOperacion.subTotal || null,
        ivaTotalProveedorSeg:
          responseSafeLinkContenedor?.data.data.totalOperacion.montoIva || null,
        totalProveedorSeg:
          responseSafeLinkContenedor?.data.data.totalOperacion.importe || null,
      };

      //GUARDAMOS LA SOLICITUD DE SEGURO
      const idSeguro = await this.createSeguro(seguroSave, idUsuarioReq);

      const seguroSendMail = await this.findOne(idSeguro);

      await this.sendSolicitudMailService.sendSolicitudMail(seguroSendMail);
    }

    return 'ok';
  }

  //REN-02: LISTADO PAGINADO CON LAS COLUMNAS QUE USA LA TABLA (EL DETALLE COMPLETO SE PIDE CON detalles/:id).
  //EL PERFIL 3 SOLO VE LOS SUYOS, IGUAL QUE findAllMisSeguros
  listado(
    consulta: ConsultaSegurosDto,
    idUsuario: number,
    soloPropios: boolean,
  ) {
    const tipos =
      consulta.tipo === 'carga'
        ? [17980, 18013]
        : consulta.tipo === 'contenedor'
          ? [18018]
          : [17980, 18013, 18018];
    const condiciones = [
      `idTipoSolicitudSeg IN (${tipos.map(() => '?').join(',')})`,
    ];
    const parametros: unknown[] = [...tipos];
    if (soloPropios) {
      condiciones.push('idUsuarioSeg = ?');
      parametros.push(idUsuario);
    }
    return consultarPaginado(
      this.segurosRepository,
      {
        columnas:
          'idSeguro,idTipoSolicitudSeg,idEstatusSeg,isFijoSeg,idFacturaSeg,serieLocalF,folioLocalF,idClienteSeg,nomCliente,idClienteBaseSeg,nomClienteBase,idBeneficiarioSeg,nomBeneficiario,idSeguroSafelinkSeg,numOperacionSafelinkSeg,numSeguridadSafelinkSeg,numGuiaSeg,numContenedorUnoSeg,numContenedorDosSeg,sumaAseguradaContenedorUnoSeg,costoMercanciaMxnSeg,tipoCambioMxnSeg,totalClienteSeg,idUsuarioSeg,nomUsuario,fechaAltaSeg,fechaCoberturaSeg,horaCoberturaSeg,isMonitoreoSatelitalSeg,isMonitoreoEspecializadoSeg',
        desde:
          'seguros LEFT JOIN cliente_base ON seguros.idClienteBaseSeg=cliente_base.idClienteBase LEFT JOIN beneficiarios ON seguros.idBeneficiarioSeg=beneficiarios.idBeneficiario LEFT JOIN clientes ON seguros.idClienteSeg=clientes.idCliente LEFT JOIN facturas ON seguros.idFacturaSeg=facturas.idFactura LEFT JOIN usuarios ON seguros.idUsuarioSeg=usuarios.idUsuario',
        condiciones,
        parametros,
        columnasBusqueda: [
          'numOperacionSafelinkSeg',
          'numSeguridadSafelinkSeg',
          'nomBeneficiario',
          'numGuiaSeg',
          'numContenedorUnoSeg',
          'numContenedorDosSeg',
          'nomUsuario',
        ],
        columnaEstatus: 'idEstatusSeg',
        columnaFecha: 'fechaAltaSeg',
        ordenarPor: 'isFijoSeg DESC, idSeguro DESC',
      },
      consulta,
    );
  }

  async findAll() {
    return this.segurosRepository
      .query(`SELECT idSeguro,idProveedorSeg,nomAsegurado,idTipoSolicitudSeg,idClienteBaseSeg,nomClienteBase,idBeneficiarioSeg,nomBeneficiario,rfcB,codigoPostalB,e4.nomEstado AS estadoB,municipioB,coloniaB,calleB,numExteriorB,numInteriorB,nomBeneficiarioDosSeg,numGuiaSeg,fechaCoberturaSeg,horaCoberturaSeg,fechaLlegadaSeg,idTransportistaSeg,nomTransportista,isMonitoreoEspecializadoT,idLineaTransporteSeg,nomLineaTransporte,idVehiculoSeg,nomVehiculo,placasSeg,marcaSeg,serieSeg,colorSeg,modeloSeg,motorSeg,nomChoferSeg,idTransporteSeg,nomTransporte,idBuqueSeg,nomBuque,numViajeBuqueSeg,idEmbarqueSeg,nomEmbarque,isGpsSeg,isMalEstadoMercanciaSeg,isContinuidadTransitoSeg,idCarreteraSeg,nomCarretera,idTrasladoSeg,nomTraslado,idPaisOrigenSeg,p1.nomPais AS nomPaisOrigen,idPaisOrigenCoberturaSeg,p2.nomPais AS nomPaisOrigenCobertura,idPaisDestinoCoberturaSeg,p3.nomPais AS nomPaisDestinoCobertura,idEstadoOrigenCoberturaSeg,e1.nomEstado AS nomEstadoOrigenCobertura,idEstadoDestinoCoberturaSeg,e2.nomEstado AS nomEstadoDestinoCobertura,municipioOrigenCoberturaSeg,municipioDestinoCoberturaSeg,isRedondoSeg,idPaisDestinoRedondoSeg,p4.nomPais AS nomPaisDestinoRedondo,idEstadoDestinoRedondoSeg,e3.nomEstado AS nomEstadoDestinoRedondo,municipioDestinoRedondoSeg,rutaViajeSeg,idUbicacionBienesSeg,nomUbicacionBien,idPuertoCargaSeg,pa1.nomPuertoAeropuerto AS nomPuertoCarga,idPuertoDescargaSeg,pa2.nomPuertoAeropuerto AS nomPuertoDescarga,mercanciaSeg,idComoditySeg,nomComodity,isCargaSobredimensionadaSeg,idEmpaqueSeg,nomEmpaque,idMonedaSeg,nomMoneda,costoMercanciaSeg,tipoCambioMxnSeg,costoMercanciaMxnSeg,incrementalSeg,isContenedorAseguradoSeg,isRemolqueFullSeg,idTipoContenedorUnoSeg,numContenedorUnoSeg,idTamanoContenedorUnoSeg,c1.nomContenedor AS nomTamanoContenedorUno,idSumaAseguradaContenedorUnoSeg,sumaAseguradaContenedorUnoSeg,idTipoContenedorDosSeg,numContenedorDosSeg,idTamanoContenedorDosSeg,c2.nomContenedor AS nomTamanoContenedorDos,idSumaAseguradaContenedorDosSeg,sumaAseguradaContenedorDosSeg,observacionSeg,idClienteSeg,nomCliente,rfcC,correoC,nomFormaPago,idDomicilioClienteSeg,codigoPostalDC,e5.nomEstado AS estadoDC,municipioDC,coloniaDC,calleDC,numExteriorDC,numInteriorDC,subtotalProveedorSeg,ivaTotalProveedorSeg,totalProveedorSeg,cuotaAsignadaClienteSeg,isCuotaMinimaSeg,ivaAsignadoSeg,subtotalClienteSeg,ivaTotalClienteSeg,totalClienteSeg,idSeguroSafelinkSeg,numOperacionSafelinkSeg,numSeguridadSafelinkSeg,condicionObligatoriaSafelinkSeg,transporteBuqueSafelinkSeg,rutasProgramadasSafelinkSeg,caminosCuotaSafelinkSeg,telefonosCelularesSafelinkSeg,sellosCandadosSafelinkSeg,revisionExhaustivaSafelinkSeg,dimensionesCapacidadSafelinkSeg,estadiaSafelinkSeg,sistemasMonitoreoSafelinkSeg,monitoreoGpsSafelinkSeg,textoDefaultSafelinkSeg,fechaCertificadoSeg,idCotizacionSeg,idFacturaSeg,serieLocalF,folioLocalF,idUsuarioSeg,nomUsuario,fechaAltaSeg,idEstatusSeg,isFijoSeg,isMonitoreoSatelitalSeg,costoMonitoreoSatelitalSeg,isMonitoreoEspecializadoSeg FROM seguros
    LEFT JOIN asegurados ON seguros.idProveedorSeg=asegurados.idAsegurado LEFT JOIN cliente_base ON seguros.idClienteBaseSeg=cliente_base.idClienteBase LEFT JOIN beneficiarios ON seguros.idBeneficiarioSeg=beneficiarios.idBeneficiario LEFT JOIN estados e4 ON beneficiarios.idEstadoB=e4.idEstado LEFT JOIN transportistas ON seguros.idTransportistaSeg=transportistas.idTransportista LEFT JOIN linea_transporte ON seguros.idLineaTransporteSeg=linea_transporte.idLineaTransporte LEFT JOIN vehiculos ON seguros.idVehiculoSeg=vehiculos.idVehiculo LEFT JOIN transportes ON seguros.idTransporteSeg=transportes.idTransporte LEFT JOIN buques ON seguros.idBuqueSeg=buques.idBuque LEFT JOIN embarques ON seguros.idEmbarqueSeg=embarques.idEmbarque LEFT JOIN carreteras ON seguros.idCarreteraSeg=carreteras.idCarretera LEFT JOIN traslados ON seguros.idTrasladoSeg=traslados.idTraslado LEFT JOIN paises p1 ON seguros.idPaisOrigenSeg=p1.idPais LEFT JOIN paises p2 ON seguros.idPaisOrigenCoberturaSeg=p2.idPais LEFT JOIN paises p3 ON seguros.idPaisDestinoCoberturaSeg=p3.idPais LEFT JOIN estados e1 ON seguros.idEstadoOrigenCoberturaSeg=e1.idEstado LEFT JOIN estados e2 ON seguros.idEstadoDestinoCoberturaSeg=e2.idEstado LEFT JOIN paises p4 ON seguros.idPaisDestinoRedondoSeg=p4.idPais LEFT JOIN estados e3 ON seguros.idEstadoDestinoRedondoSeg=e3.idEstado LEFT JOIN ubicaciones_bienes ON seguros.idUbicacionBienesSeg=ubicaciones_bienes.idUbicacionBien LEFT JOIN puerto_aeropuerto pa1 ON seguros.idPuertoCargaSeg=pa1.idPuertoAeropuerto LEFT JOIN puerto_aeropuerto pa2 ON seguros.idPuertoDescargaSeg=pa2.idPuertoAeropuerto LEFT JOIN comodities ON seguros.idComoditySeg=comodities.idComodity LEFT JOIN empaques ON seguros.idEmpaqueSeg=empaques.idEmpaque LEFT JOIN monedas ON seguros.idMonedaSeg=monedas.idMoneda LEFT JOIN contenedores c1 ON seguros.idTamanoContenedorUnoSeg=c1.idContenedor LEFT JOIN contenedores c2 ON seguros.idTamanoContenedorDosSeg=c2.idContenedor LEFT JOIN clientes ON seguros.idClienteSeg=clientes.idCliente LEFT JOIN forma_pago ON clientes.idFormaPagoC=forma_pago.idFormaPago LEFT JOIN domicilio_cliente ON seguros.idDomicilioClienteSeg=domicilio_cliente.idDomicilioCliente LEFT JOIN estados e5 ON domicilio_cliente.idEstadoDC=e5.idEstado LEFT JOIN facturas ON seguros.idFacturaSeg=facturas.idFactura LEFT JOIN usuarios ON seguros.idUsuarioSeg=usuarios.idUsuario ORDER BY isFijoSeg DESC, idSeguro DESC`);
  }

  findAllMisSeguros(idUsuario: number) {
    return this.segurosRepository.query(
      `SELECT idSeguro,idProveedorSeg,nomAsegurado,idTipoSolicitudSeg,idClienteBaseSeg,nomClienteBase,idBeneficiarioSeg,nomBeneficiario,rfcB,codigoPostalB,e4.nomEstado AS estadoB,municipioB,coloniaB,calleB,numExteriorB,numInteriorB,nomBeneficiarioDosSeg,numGuiaSeg,fechaCoberturaSeg,horaCoberturaSeg,fechaLlegadaSeg,idTransportistaSeg,nomTransportista,isMonitoreoEspecializadoT,idLineaTransporteSeg,nomLineaTransporte,idVehiculoSeg,nomVehiculo,placasSeg,marcaSeg,serieSeg,colorSeg,modeloSeg,motorSeg,nomChoferSeg,idTransporteSeg,nomTransporte,idBuqueSeg,nomBuque,numViajeBuqueSeg,idEmbarqueSeg,nomEmbarque,isGpsSeg,isMalEstadoMercanciaSeg,isContinuidadTransitoSeg,idCarreteraSeg,nomCarretera,idTrasladoSeg,nomTraslado,idPaisOrigenSeg,p1.nomPais AS nomPaisOrigen,idPaisOrigenCoberturaSeg,p2.nomPais AS nomPaisOrigenCobertura,idPaisDestinoCoberturaSeg,p3.nomPais AS nomPaisDestinoCobertura,idEstadoOrigenCoberturaSeg,e1.nomEstado AS nomEstadoOrigenCobertura,idEstadoDestinoCoberturaSeg,e2.nomEstado AS nomEstadoDestinoCobertura,municipioOrigenCoberturaSeg,municipioDestinoCoberturaSeg,isRedondoSeg,idPaisDestinoRedondoSeg,p4.nomPais AS nomPaisDestinoRedondo,idEstadoDestinoRedondoSeg,e3.nomEstado AS nomEstadoDestinoRedondo,municipioDestinoRedondoSeg,rutaViajeSeg,idUbicacionBienesSeg,nomUbicacionBien,idPuertoCargaSeg,pa1.nomPuertoAeropuerto AS nomPuertoCarga,idPuertoDescargaSeg,pa2.nomPuertoAeropuerto AS nomPuertoDescarga,mercanciaSeg,idComoditySeg,nomComodity,isCargaSobredimensionadaSeg,idEmpaqueSeg,nomEmpaque,idMonedaSeg,nomMoneda,costoMercanciaSeg,tipoCambioMxnSeg,costoMercanciaMxnSeg,incrementalSeg,isContenedorAseguradoSeg,isRemolqueFullSeg,idTipoContenedorUnoSeg,numContenedorUnoSeg,idTamanoContenedorUnoSeg,c1.nomContenedor AS nomTamanoContenedorUno,idSumaAseguradaContenedorUnoSeg,sumaAseguradaContenedorUnoSeg,idTipoContenedorDosSeg,numContenedorDosSeg,idTamanoContenedorDosSeg,c2.nomContenedor AS nomTamanoContenedorDos,idSumaAseguradaContenedorDosSeg,sumaAseguradaContenedorDosSeg,observacionSeg,idClienteSeg,nomCliente,rfcC,correoC,nomFormaPago,idDomicilioClienteSeg,codigoPostalDC,e5.nomEstado AS estadoDC,municipioDC,coloniaDC,calleDC,numExteriorDC,numInteriorDC,subtotalProveedorSeg,ivaTotalProveedorSeg,totalProveedorSeg,cuotaAsignadaClienteSeg,isCuotaMinimaSeg,ivaAsignadoSeg,subtotalClienteSeg,ivaTotalClienteSeg,totalClienteSeg,idSeguroSafelinkSeg,numOperacionSafelinkSeg,numSeguridadSafelinkSeg,condicionObligatoriaSafelinkSeg,transporteBuqueSafelinkSeg,rutasProgramadasSafelinkSeg,caminosCuotaSafelinkSeg,telefonosCelularesSafelinkSeg,sellosCandadosSafelinkSeg,revisionExhaustivaSafelinkSeg,dimensionesCapacidadSafelinkSeg,estadiaSafelinkSeg,sistemasMonitoreoSafelinkSeg,monitoreoGpsSafelinkSeg,textoDefaultSafelinkSeg,fechaCertificadoSeg,idCotizacionSeg,idFacturaSeg,serieLocalF,folioLocalF,idUsuarioSeg,nomUsuario,fechaAltaSeg,idEstatusSeg,isFijoSeg,isMonitoreoSatelitalSeg,costoMonitoreoSatelitalSeg,isMonitoreoEspecializadoSeg FROM seguros
    LEFT JOIN asegurados ON seguros.idProveedorSeg=asegurados.idAsegurado LEFT JOIN cliente_base ON seguros.idClienteBaseSeg=cliente_base.idClienteBase LEFT JOIN beneficiarios ON seguros.idBeneficiarioSeg=beneficiarios.idBeneficiario LEFT JOIN estados e4 ON beneficiarios.idEstadoB=e4.idEstado LEFT JOIN transportistas ON seguros.idTransportistaSeg=transportistas.idTransportista LEFT JOIN linea_transporte ON seguros.idLineaTransporteSeg=linea_transporte.idLineaTransporte LEFT JOIN vehiculos ON seguros.idVehiculoSeg=vehiculos.idVehiculo LEFT JOIN transportes ON seguros.idTransporteSeg=transportes.idTransporte LEFT JOIN buques ON seguros.idBuqueSeg=buques.idBuque LEFT JOIN embarques ON seguros.idEmbarqueSeg=embarques.idEmbarque LEFT JOIN carreteras ON seguros.idCarreteraSeg=carreteras.idCarretera LEFT JOIN traslados ON seguros.idTrasladoSeg=traslados.idTraslado LEFT JOIN paises p1 ON seguros.idPaisOrigenSeg=p1.idPais LEFT JOIN paises p2 ON seguros.idPaisOrigenCoberturaSeg=p2.idPais LEFT JOIN paises p3 ON seguros.idPaisDestinoCoberturaSeg=p3.idPais LEFT JOIN estados e1 ON seguros.idEstadoOrigenCoberturaSeg=e1.idEstado LEFT JOIN estados e2 ON seguros.idEstadoDestinoCoberturaSeg=e2.idEstado LEFT JOIN paises p4 ON seguros.idPaisDestinoRedondoSeg=p4.idPais LEFT JOIN estados e3 ON seguros.idEstadoDestinoRedondoSeg=e3.idEstado LEFT JOIN ubicaciones_bienes ON seguros.idUbicacionBienesSeg=ubicaciones_bienes.idUbicacionBien LEFT JOIN puerto_aeropuerto pa1 ON seguros.idPuertoCargaSeg=pa1.idPuertoAeropuerto LEFT JOIN puerto_aeropuerto pa2 ON seguros.idPuertoDescargaSeg=pa2.idPuertoAeropuerto LEFT JOIN comodities ON seguros.idComoditySeg=comodities.idComodity LEFT JOIN empaques ON seguros.idEmpaqueSeg=empaques.idEmpaque LEFT JOIN monedas ON seguros.idMonedaSeg=monedas.idMoneda LEFT JOIN contenedores c1 ON seguros.idTamanoContenedorUnoSeg=c1.idContenedor LEFT JOIN contenedores c2 ON seguros.idTamanoContenedorDosSeg=c2.idContenedor LEFT JOIN clientes ON seguros.idClienteSeg=clientes.idCliente LEFT JOIN forma_pago ON clientes.idFormaPagoC=forma_pago.idFormaPago LEFT JOIN domicilio_cliente ON seguros.idDomicilioClienteSeg=domicilio_cliente.idDomicilioCliente LEFT JOIN estados e5 ON domicilio_cliente.idEstadoDC=e5.idEstado LEFT JOIN facturas ON seguros.idFacturaSeg=facturas.idFactura LEFT JOIN usuarios ON seguros.idUsuarioSeg=usuarios.idUsuario WHERE idUsuarioSeg=? ORDER BY isFijoSeg DESC, idSeguro DESC`,
      [idUsuario],
    );
  }

  findAllForFacturas(idFactura: number) {
    return this.segurosRepository.query(
      `SELECT idSeguro,idProveedorSeg,nomAsegurado,idTipoSolicitudSeg,idClienteBaseSeg,nomClienteBase,idBeneficiarioSeg,nomBeneficiario,rfcB,codigoPostalB,e4.nomEstado AS estadoB,municipioB,coloniaB,calleB,numExteriorB,numInteriorB,nomBeneficiarioDosSeg,numGuiaSeg,fechaCoberturaSeg,horaCoberturaSeg,fechaLlegadaSeg,idTransportistaSeg,nomTransportista,isMonitoreoEspecializadoT,idLineaTransporteSeg,nomLineaTransporte,idVehiculoSeg,nomVehiculo,placasSeg,marcaSeg,serieSeg,colorSeg,modeloSeg,motorSeg,nomChoferSeg,idTransporteSeg,nomTransporte,idBuqueSeg,nomBuque,numViajeBuqueSeg,idEmbarqueSeg,nomEmbarque,isGpsSeg,isMalEstadoMercanciaSeg,isContinuidadTransitoSeg,idCarreteraSeg,nomCarretera,idTrasladoSeg,nomTraslado,idPaisOrigenSeg,p1.nomPais AS nomPaisOrigen,idPaisOrigenCoberturaSeg,p2.nomPais AS nomPaisOrigenCobertura,idPaisDestinoCoberturaSeg,p3.nomPais AS nomPaisDestinoCobertura,idEstadoOrigenCoberturaSeg,e1.nomEstado AS nomEstadoOrigenCobertura,idEstadoDestinoCoberturaSeg,e2.nomEstado AS nomEstadoDestinoCobertura,municipioOrigenCoberturaSeg,municipioDestinoCoberturaSeg,isRedondoSeg,idPaisDestinoRedondoSeg,p4.nomPais AS nomPaisDestinoRedondo,idEstadoDestinoRedondoSeg,e3.nomEstado AS nomEstadoDestinoRedondo,municipioDestinoRedondoSeg,rutaViajeSeg,idUbicacionBienesSeg,nomUbicacionBien,idPuertoCargaSeg,pa1.nomPuertoAeropuerto AS nomPuertoCarga,idPuertoDescargaSeg,pa2.nomPuertoAeropuerto AS nomPuertoDescarga,mercanciaSeg,idComoditySeg,nomComodity,isCargaSobredimensionadaSeg,idEmpaqueSeg,nomEmpaque,idMonedaSeg,nomMoneda,costoMercanciaSeg,tipoCambioMxnSeg,costoMercanciaMxnSeg,incrementalSeg,isContenedorAseguradoSeg,isRemolqueFullSeg,idTipoContenedorUnoSeg,numContenedorUnoSeg,idTamanoContenedorUnoSeg,c1.nomContenedor AS nomTamanoContenedorUno,idSumaAseguradaContenedorUnoSeg,sumaAseguradaContenedorUnoSeg,idTipoContenedorDosSeg,numContenedorDosSeg,idTamanoContenedorDosSeg,c2.nomContenedor AS nomTamanoContenedorDos,idSumaAseguradaContenedorDosSeg,sumaAseguradaContenedorDosSeg,observacionSeg,idClienteSeg,nomCliente,rfcC,correoC,nomFormaPago,idDomicilioClienteSeg,codigoPostalDC,e5.nomEstado AS estadoDC,municipioDC,coloniaDC,calleDC,numExteriorDC,numInteriorDC,subtotalProveedorSeg,ivaTotalProveedorSeg,totalProveedorSeg,cuotaAsignadaClienteSeg,isCuotaMinimaSeg,ivaAsignadoSeg,subtotalClienteSeg,ivaTotalClienteSeg,totalClienteSeg,idSeguroSafelinkSeg,numOperacionSafelinkSeg,numSeguridadSafelinkSeg,condicionObligatoriaSafelinkSeg,transporteBuqueSafelinkSeg,rutasProgramadasSafelinkSeg,caminosCuotaSafelinkSeg,telefonosCelularesSafelinkSeg,sellosCandadosSafelinkSeg,revisionExhaustivaSafelinkSeg,dimensionesCapacidadSafelinkSeg,estadiaSafelinkSeg,sistemasMonitoreoSafelinkSeg,monitoreoGpsSafelinkSeg,textoDefaultSafelinkSeg,fechaCertificadoSeg,idCotizacionSeg,idFacturaSeg,serieLocalF,folioLocalF,idUsuarioSeg,nomUsuario,fechaAltaSeg,idEstatusSeg,isFijoSeg,isMonitoreoSatelitalSeg,costoMonitoreoSatelitalSeg,isMonitoreoEspecializadoSeg FROM seguros
    LEFT JOIN asegurados ON seguros.idProveedorSeg=asegurados.idAsegurado LEFT JOIN cliente_base ON seguros.idClienteBaseSeg=cliente_base.idClienteBase LEFT JOIN beneficiarios ON seguros.idBeneficiarioSeg=beneficiarios.idBeneficiario LEFT JOIN estados e4 ON beneficiarios.idEstadoB=e4.idEstado LEFT JOIN transportistas ON seguros.idTransportistaSeg=transportistas.idTransportista LEFT JOIN linea_transporte ON seguros.idLineaTransporteSeg=linea_transporte.idLineaTransporte LEFT JOIN vehiculos ON seguros.idVehiculoSeg=vehiculos.idVehiculo LEFT JOIN transportes ON seguros.idTransporteSeg=transportes.idTransporte LEFT JOIN buques ON seguros.idBuqueSeg=buques.idBuque LEFT JOIN embarques ON seguros.idEmbarqueSeg=embarques.idEmbarque LEFT JOIN carreteras ON seguros.idCarreteraSeg=carreteras.idCarretera LEFT JOIN traslados ON seguros.idTrasladoSeg=traslados.idTraslado LEFT JOIN paises p1 ON seguros.idPaisOrigenSeg=p1.idPais LEFT JOIN paises p2 ON seguros.idPaisOrigenCoberturaSeg=p2.idPais LEFT JOIN paises p3 ON seguros.idPaisDestinoCoberturaSeg=p3.idPais LEFT JOIN estados e1 ON seguros.idEstadoOrigenCoberturaSeg=e1.idEstado LEFT JOIN estados e2 ON seguros.idEstadoDestinoCoberturaSeg=e2.idEstado LEFT JOIN paises p4 ON seguros.idPaisDestinoRedondoSeg=p4.idPais LEFT JOIN estados e3 ON seguros.idEstadoDestinoRedondoSeg=e3.idEstado LEFT JOIN ubicaciones_bienes ON seguros.idUbicacionBienesSeg=ubicaciones_bienes.idUbicacionBien LEFT JOIN puerto_aeropuerto pa1 ON seguros.idPuertoCargaSeg=pa1.idPuertoAeropuerto LEFT JOIN puerto_aeropuerto pa2 ON seguros.idPuertoDescargaSeg=pa2.idPuertoAeropuerto LEFT JOIN comodities ON seguros.idComoditySeg=comodities.idComodity LEFT JOIN empaques ON seguros.idEmpaqueSeg=empaques.idEmpaque LEFT JOIN monedas ON seguros.idMonedaSeg=monedas.idMoneda LEFT JOIN contenedores c1 ON seguros.idTamanoContenedorUnoSeg=c1.idContenedor LEFT JOIN contenedores c2 ON seguros.idTamanoContenedorDosSeg=c2.idContenedor LEFT JOIN clientes ON seguros.idClienteSeg=clientes.idCliente LEFT JOIN forma_pago ON clientes.idFormaPagoC=forma_pago.idFormaPago LEFT JOIN domicilio_cliente ON seguros.idDomicilioClienteSeg=domicilio_cliente.idDomicilioCliente LEFT JOIN estados e5 ON domicilio_cliente.idEstadoDC=e5.idEstado LEFT JOIN facturas ON seguros.idFacturaSeg=facturas.idFactura LEFT JOIN usuarios ON seguros.idUsuarioSeg=usuarios.idUsuario WHERE idFacturaSeg=?`,
      [idFactura],
    );
  }

  async findOne(id: number) {
    const seguroOne = await this.segurosRepository.query(
      `SELECT idSeguro,idProveedorSeg,nomAsegurado,idTipoSolicitudSeg,idClienteBaseSeg,nomClienteBase,idBeneficiarioSeg,nomBeneficiario,rfcB,idPaisB,codigoPostalB,e4.nomEstado AS estadoB,municipioB,coloniaB,calleB,numExteriorB,numInteriorB,nomBeneficiarioDosSeg,numGuiaSeg,fechaCoberturaSeg,horaCoberturaSeg,fechaLlegadaSeg,idTransportistaSeg,nomTransportista,isMonitoreoEspecializadoT,idLineaTransporteSeg,nomLineaTransporte,idVehiculoSeg,nomVehiculo,placasSeg,marcaSeg,serieSeg,colorSeg,modeloSeg,motorSeg,nomChoferSeg,idTransporteSeg,nomTransporte,idBuqueSeg,nomBuque,numViajeBuqueSeg,idEmbarqueSeg,nomEmbarque,isGpsSeg,isMalEstadoMercanciaSeg,isContinuidadTransitoSeg,idCarreteraSeg,nomCarretera,idTrasladoSeg,nomTraslado,idPaisOrigenSeg,p1.nomPais AS nomPaisOrigen,idPaisOrigenCoberturaSeg,p2.nomPais AS nomPaisOrigenCobertura,idPaisDestinoCoberturaSeg,p3.nomPais AS nomPaisDestinoCobertura,idEstadoOrigenCoberturaSeg,e1.nomEstado AS nomEstadoOrigenCobertura,idEstadoDestinoCoberturaSeg,e2.nomEstado AS nomEstadoDestinoCobertura,municipioOrigenCoberturaSeg,municipioDestinoCoberturaSeg,isRedondoSeg,idPaisDestinoRedondoSeg,p4.nomPais AS nomPaisDestinoRedondo,idEstadoDestinoRedondoSeg,e3.nomEstado AS nomEstadoDestinoRedondo,municipioDestinoRedondoSeg,rutaViajeSeg,idUbicacionBienesSeg,nomUbicacionBien,idPuertoCargaSeg,pa1.nomPuertoAeropuerto AS nomPuertoCarga,idPuertoDescargaSeg,pa2.nomPuertoAeropuerto AS nomPuertoDescarga,mercanciaSeg,idComoditySeg,nomComodity,isCargaSobredimensionadaSeg,idEmpaqueSeg,nomEmpaque,idMonedaSeg,nomMoneda,costoMercanciaSeg,tipoCambioMxnSeg,costoMercanciaMxnSeg,incrementalSeg,isContenedorAseguradoSeg,isRemolqueFullSeg,idTipoContenedorUnoSeg,numContenedorUnoSeg,idTamanoContenedorUnoSeg,c1.nomContenedor AS nomTamanoContenedorUno,idSumaAseguradaContenedorUnoSeg,sumaAseguradaContenedorUnoSeg,idTipoContenedorDosSeg,numContenedorDosSeg,idTamanoContenedorDosSeg,c2.nomContenedor AS nomTamanoContenedorDos,idSumaAseguradaContenedorDosSeg,sumaAseguradaContenedorDosSeg,observacionSeg,idClienteSeg,nomCliente,rfcC,correoC,nomFormaPago,idDomicilioClienteSeg,codigoPostalDC,e5.nomEstado AS estadoDC,municipioDC,coloniaDC,calleDC,numExteriorDC,numInteriorDC,subtotalProveedorSeg,ivaTotalProveedorSeg,totalProveedorSeg,cuotaAsignadaClienteSeg,isCuotaMinimaSeg,ivaAsignadoSeg,subtotalClienteSeg,ivaTotalClienteSeg,totalClienteSeg,idSeguroSafelinkSeg,numOperacionSafelinkSeg,numSeguridadSafelinkSeg,condicionObligatoriaSafelinkSeg,transporteBuqueSafelinkSeg,rutasProgramadasSafelinkSeg,caminosCuotaSafelinkSeg,telefonosCelularesSafelinkSeg,sellosCandadosSafelinkSeg,revisionExhaustivaSafelinkSeg,dimensionesCapacidadSafelinkSeg,estadiaSafelinkSeg,sistemasMonitoreoSafelinkSeg,monitoreoGpsSafelinkSeg,textoDefaultSafelinkSeg,fechaCertificadoSeg,idCotizacionSeg,idFacturaSeg,serieLocalF,folioLocalF,idUsuarioSeg,nomUsuario,fechaAltaSeg,idEstatusSeg,isFijoSeg,isMonitoreoSatelitalSeg,costoMonitoreoSatelitalSeg,isMonitoreoEspecializadoSeg FROM seguros
    LEFT JOIN asegurados ON seguros.idProveedorSeg=asegurados.idAsegurado LEFT JOIN cliente_base ON seguros.idClienteBaseSeg=cliente_base.idClienteBase LEFT JOIN beneficiarios ON seguros.idBeneficiarioSeg=beneficiarios.idBeneficiario LEFT JOIN estados e4 ON beneficiarios.idEstadoB=e4.idEstado LEFT JOIN transportistas ON seguros.idTransportistaSeg=transportistas.idTransportista LEFT JOIN linea_transporte ON seguros.idLineaTransporteSeg=linea_transporte.idLineaTransporte LEFT JOIN vehiculos ON seguros.idVehiculoSeg=vehiculos.idVehiculo LEFT JOIN transportes ON seguros.idTransporteSeg=transportes.idTransporte LEFT JOIN buques ON seguros.idBuqueSeg=buques.idBuque LEFT JOIN embarques ON seguros.idEmbarqueSeg=embarques.idEmbarque LEFT JOIN carreteras ON seguros.idCarreteraSeg=carreteras.idCarretera LEFT JOIN traslados ON seguros.idTrasladoSeg=traslados.idTraslado LEFT JOIN paises p1 ON seguros.idPaisOrigenSeg=p1.idPais LEFT JOIN paises p2 ON seguros.idPaisOrigenCoberturaSeg=p2.idPais LEFT JOIN paises p3 ON seguros.idPaisDestinoCoberturaSeg=p3.idPais LEFT JOIN estados e1 ON seguros.idEstadoOrigenCoberturaSeg=e1.idEstado LEFT JOIN estados e2 ON seguros.idEstadoDestinoCoberturaSeg=e2.idEstado LEFT JOIN paises p4 ON seguros.idPaisDestinoRedondoSeg=p4.idPais LEFT JOIN estados e3 ON seguros.idEstadoDestinoRedondoSeg=e3.idEstado LEFT JOIN ubicaciones_bienes ON seguros.idUbicacionBienesSeg=ubicaciones_bienes.idUbicacionBien LEFT JOIN puerto_aeropuerto pa1 ON seguros.idPuertoCargaSeg=pa1.idPuertoAeropuerto LEFT JOIN puerto_aeropuerto pa2 ON seguros.idPuertoDescargaSeg=pa2.idPuertoAeropuerto LEFT JOIN comodities ON seguros.idComoditySeg=comodities.idComodity LEFT JOIN empaques ON seguros.idEmpaqueSeg=empaques.idEmpaque LEFT JOIN monedas ON seguros.idMonedaSeg=monedas.idMoneda LEFT JOIN contenedores c1 ON seguros.idTamanoContenedorUnoSeg=c1.idContenedor LEFT JOIN contenedores c2 ON seguros.idTamanoContenedorDosSeg=c2.idContenedor LEFT JOIN clientes ON seguros.idClienteSeg=clientes.idCliente LEFT JOIN forma_pago ON clientes.idFormaPagoC=forma_pago.idFormaPago LEFT JOIN domicilio_cliente ON seguros.idDomicilioClienteSeg=domicilio_cliente.idDomicilioCliente LEFT JOIN estados e5 ON domicilio_cliente.idEstadoDC=e5.idEstado LEFT JOIN facturas ON seguros.idFacturaSeg=facturas.idFactura LEFT JOIN usuarios ON seguros.idUsuarioSeg=usuarios.idUsuario WHERE idSeguro=?`,
      [id],
    );

    const seguroFound = seguroOne[0];
    return seguroFound;
  }

  async verifyGuiaExiste(numGuia: string, idSeguro: number) {
    if (idSeguro === 0) {
      const existeNumGuia = await this.segurosRepository.findOneBy({
        numGuiaSeg: numGuia,
      });

      if (existeNumGuia) {
        return { fechaAlta: existeNumGuia.fechaAltaSeg };
      }

      return false;
    } else {
      const existeNumGuia = await this.segurosRepository.findOneBy({
        numGuiaSeg: numGuia,
        idSeguro: Not(idSeguro),
      });

      if (existeNumGuia) {
        return { fechaAlta: existeNumGuia.fechaAltaSeg };
      }

      return false;
    }
  }

  async findOneContenedor(numContenedor: string, idSeguro: number) {
    if (idSeguro === 0) {
      const existeContenedorUnoCarga = await this.segurosRepository.findOneBy({
        numContenedorUnoSeg: numContenedor,
      });

      if (existeContenedorUnoCarga) {
        return { fechaAlta: existeContenedorUnoCarga.fechaAltaSeg };
      }

      const existeContenedorDosCarga = await this.segurosRepository.findOneBy({
        numContenedorDosSeg: numContenedor,
      });

      if (existeContenedorDosCarga) {
        return { fechaAlta: existeContenedorDosCarga.fechaAltaSeg };
      }

      return false;
    } else {
      const existeContenedorUnoCarga = await this.segurosRepository.findOneBy({
        numContenedorUnoSeg: numContenedor,
        idSeguro: Not(idSeguro),
      });

      if (existeContenedorUnoCarga) {
        return { fechaAlta: existeContenedorUnoCarga.fechaAltaSeg };
      }

      const existeContenedorDosCarga = await this.segurosRepository.findOneBy({
        numContenedorDosSeg: numContenedor,
        idSeguro: Not(idSeguro),
      });

      if (existeContenedorDosCarga) {
        return { fechaAlta: existeContenedorDosCarga.fechaAltaSeg };
      }

      return false;
    }
  }

  async update(
    idSeguro: number,
    seguro: UpdateSegurosDto,
    idUsuarioReq: number,
  ) {
    let tipoCambioMxnVar: number | null = null;
    let responseSafeLink: any,
      updateSeguro: any,
      costoMercanciaMxnVar: number = 0;

    //OBTENEMOS LA FECHA DE HOY EN FORMATO AAAA/MM/DD
    const today = this.getFechaHoy();

    //OBTENEMOS LOS DATOS DE LA EMPRESA
    const empresaFound = await this.empresaRepository.findOneBy({
      idEmpresa: 1,
    });

    if (!empresaFound) {
      throw new HttpException('Empresa no encontrada', HttpStatus.NOT_FOUND);
    }

    const usuarioFound = await this.usuarioRepository.findOneBy({
      idUsuario: idUsuarioReq,
    });

    if (!usuarioFound) {
      throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
    }

    //OBTENEMOS LOS DATOS DEL BENEFICIARIO
    const beneficiarioFound = await this.beneficiarioRepository.findOneBy({
      idBeneficiario: seguro.idBeneficiarioSeg,
    });

    if (!beneficiarioFound) {
      throw new HttpException(
        'Beneficiario no encontrado',
        HttpStatus.NOT_FOUND,
      );
    }

    const seguroFound = await this.segurosRepository.findOneBy({
      idSeguro: idSeguro,
    });

    if (!seguroFound) {
      throw new HttpException('El seguro no existe', HttpStatus.NOT_FOUND); //codigo 404
    }

    //UN SEGURO CERTIFICADO YA NO SE EDITA: LA POLIZA NO CAMBIARIA EN SAFELINK Y LOS DATOS DEJARIAN DE COINCIDIR
    if (
      Number(seguroFound.idEstatusSeg) >= SegurosService.ESTATUS_CERTIFICADO
    ) {
      throw new HttpException(
        'El seguro ya está certificado y no se puede editar',
        HttpStatus.CONFLICT,
      );
    }

    //VAL-01: SE VALIDA EL SEGURO COMO QUEDARIA (LO GUARDADO MAS LO QUE LLEGA), CON EL TIPO DE SOLICITUD GUARDADO
    const cambios = Object.fromEntries(
      Object.entries(seguro).filter(([, valor]) => valor !== undefined),
    );
    await this.validarCaptura(
      [
        {
          ...seguroFound,
          ...cambios,
          idTipoSolicitudSeg: seguroFound.idTipoSolicitudSeg,
        },
      ],
      false,
    );

    //OBTENEMOS EL TOKEN DE SAFELINK
    const tokenSafelink =
      await this.getTokenSafeLinkService.getTokenSafeLink(usuarioFound);

    let getTipoCambioSafeLink: any;
    try {
      getTipoCambioSafeLink = await httpProveedor.get(
        `${process.env.URL_API_SAFELINK}/getTipoCambio/date/${today}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': `${process.env.API_KEY_SAFELINK}`,
            Authorization: `Bearer ${tokenSafelink}`,
          },
        },
      );
    } catch (error) {
      this.throwErrorService.throwErrorService(
        'Obtenemos datos de safelink',
        error,
        HttpStatus.UNAUTHORIZED,
      );
    }

    tipoCambioMxnVar = Number(getTipoCambioSafeLink.data.data.tipo_cambio);

    //VERIFICAMOS QUE TIPO DE SOLICITUD VAMOS A EDITAR
    //CONTENEDOR
    if (seguroFound.idTipoSolicitudSeg == 18018) {
      const sumaAseguradaContenedor: number =
        seguro.sumaAseguradaContenedorUnoSeg * tipoCambioMxnVar;

      //OBTENEMOS EL ATRIBUTO MARINE DEL CONTENEDOR DE SAFELINK
      const idAtributoMarineContenedor =
        await this.getAtributoMarineSafelinkContenedor(
          seguro.idTipoContenedorUnoSeg,
          sumaAseguradaContenedor,
          seguro,
          tokenSafelink,
          beneficiarioFound.idBeneficiarioSafeLink,
        );

      //OBTENEMOS LAS CONDICIONES DE LA POLIZA
      const {
        condicionObligatoriaSafelinkSeg,
        transporteBuqueSafelinkSeg,
        rutasProgramadasSafelinkSeg,
        caminosCuotaSafelinkSeg,
        telefonosCelularesSafelinkSeg,
        sellosCandadosSafelinkSeg,
        revisionExhaustivaSafelinkSeg,
        dimensionesCapacidadSafelinkSeg,
        estadiaSafelinkSeg,
        sistemasMonitoreoSafelinkSeg,
        monitoreoGpsSafelinkSeg,
        textoDefaultSafelinkSeg,
      } = await this.getCondicionesPolizaSafelink(
        idAtributoMarineContenedor,
        seguro.idEstadoOrigenCoberturaSeg,
        seguro.idEstadoDestinoCoberturaSeg,
        seguro.idComoditySeg,
        tokenSafelink,
        seguroFound.idTipoSolicitudSeg,
      );

      //VERIFICAMOS SI LA SOLICITUD NO ESTA CERTIFICADA, SI NO ESTA SE MANDAN LOS DATOS A SAFELINK
      if (seguroFound.idEstatusSeg == 1) {
        const addSeguroSafeLink = {
          idEstadoOrigen: seguro.idEstadoOrigenCoberturaSeg,
          idEstadoDestino: seguro.idEstadoDestinoCoberturaSeg,
          idRazonSocial: process.env.ID_RAZON_SOCIAL_SAFELINK,
          idBeneficiario: beneficiarioFound.idBeneficiarioSafeLink,
          idTipoCambioFuturo: getTipoCambioSafeLink.data.data.id,
          idModalidad: seguro.idTransporteSeg,
          idAtributoMarine: idAtributoMarineContenedor,
          idMoneda: 1,
          idUbicacionesBienes: seguro.idUbicacionBienesSeg,
          sumaAsegurada: sumaAseguradaContenedor,
          deducible: false,
          redondo: Boolean(seguro.isRedondoSeg),
          ciudadOrigen: seguro.municipioOrigenCoberturaSeg,
          ciudadDestino: seguro.municipioDestinoCoberturaSeg,
          fechaInicioCobertura: seguro.fechaCoberturaSeg,
          fechaFinCobertura: seguro.fechaLlegadaSeg,
          idTipoContenedor: seguro.idTipoContenedorUnoSeg,
          idTamanioContenedor: seguro.idTamanoContenedorUnoSeg,
          numContenedor: seguro.numContenedorUnoSeg,
          idPuertoAeropuertoOrigen: seguro.idPuertoCargaSeg,
          idPuertoAeropuertoDestino: seguro.idPuertoDescargaSeg,
          idBuque: seguro.idBuqueSeg,
          numViaje: seguro.numViajeBuqueSeg,
          idEstadoDestinoRedondo: Boolean(seguro.isRedondoSeg)
            ? seguro.idEstadoDestinoRedondoSeg
            : null,
          ciudadDestinoRedondo: Boolean(seguro.isRedondoSeg)
            ? seguro.municipioDestinoRedondoSeg
            : null,
          datosAdicionales: seguro.observacionSeg,
          ruta: seguro.rutaViajeSeg,
          referencias: seguro.numGuiaSeg,
          ventaClienteFinal: null,
        };

        try {
          //MANDAMOS DATOS PARA AGREGAR LA SOLICITUD
          responseSafeLink = await httpProveedor.post(
            `${process.env.URL_API_SAFELINK}/updateOperacion/${seguroFound.idSeguroSafelinkSeg}`,
            addSeguroSafeLink,
            {
              headers: {
                'Content-Type': 'application/json',
                'x-api-key': `${process.env.API_KEY_PRUEBAS_SAFELINK}`,
                Authorization: `Bearer ${tokenSafelink}`,
              },
            },
          );
        } catch (error) {
          this.throwErrorService.throwErrorService(
            'Obtenemos datos de safelink',
            error,
            HttpStatus.UNAUTHORIZED,
          );
        }
      }

      //OBTENEMOS LOS DATOS RESTANTES DEL CONTENEDOR
      const seguroContenedor: CreateSegurosDto = await this.procesoContenedor(
        seguro,
        empresaFound,
      );

      updateSeguro = {
        idClienteBaseSeg: seguroContenedor.idClienteBaseSeg,
        idBeneficiarioSeg: seguroContenedor.idBeneficiarioSeg,
        nomBeneficiarioDosSeg: seguroContenedor.nomBeneficiarioDosSeg,
        numGuiaSeg: seguroContenedor.numGuiaSeg,
        idTipoContenedorUnoSeg: seguroContenedor.idTipoContenedorUnoSeg,
        numContenedorUnoSeg: seguroContenedor.numContenedorUnoSeg,
        idTamanoContenedorUnoSeg: seguroContenedor.idTamanoContenedorUnoSeg,
        idSumaAseguradaContenedorUnoSeg:
          seguroContenedor.idSumaAseguradaContenedorUnoSeg,
        sumaAseguradaContenedorUnoSeg:
          seguroContenedor.sumaAseguradaContenedorUnoSeg,
        idMonedaSeg: 2,
        fechaCoberturaSeg: seguroContenedor.fechaCoberturaSeg,
        horaCoberturaSeg: seguroContenedor.horaCoberturaSeg,
        fechaLlegadaSeg: seguroContenedor.fechaLlegadaSeg,
        idCarreteraSeg: seguroContenedor.idCarreteraSeg,
        idPaisOrigenCoberturaSeg: seguroContenedor.idPaisOrigenCoberturaSeg,
        idPaisDestinoCoberturaSeg: seguroContenedor.idPaisDestinoCoberturaSeg,
        idEstadoOrigenCoberturaSeg: seguroContenedor.idEstadoOrigenCoberturaSeg,
        idEstadoDestinoCoberturaSeg:
          seguroContenedor.idEstadoDestinoCoberturaSeg,
        municipioOrigenCoberturaSeg:
          seguroContenedor.municipioOrigenCoberturaSeg,
        municipioDestinoCoberturaSeg:
          seguroContenedor.municipioDestinoCoberturaSeg,
        isRedondoSeg: Boolean(seguroContenedor.isRedondoSeg),
        idPaisDestinoRedondoSeg: seguroContenedor.idPaisDestinoRedondoSeg,
        idEstadoDestinoRedondoSeg: seguroContenedor.idEstadoDestinoRedondoSeg,
        municipioDestinoRedondoSeg: seguroContenedor.municipioDestinoRedondoSeg,
        rutaViajeSeg: seguroContenedor.rutaViajeSeg,
        idTransporteSeg: seguroContenedor.idTransporteSeg,
        idBuqueSeg: seguroContenedor.idBuqueSeg,
        numViajeBuqueSeg: seguroContenedor.numViajeBuqueSeg,
        idUbicacionBienesSeg: seguroContenedor.idUbicacionBienesSeg,
        idPuertoCargaSeg: seguroContenedor.idPuertoCargaSeg,
        idPuertoDescargaSeg: seguroContenedor.idPuertoDescargaSeg,
        observacionSeg: seguroContenedor.observacionSeg,
        idClienteSeg: seguroContenedor.idClienteSeg,
        idDomicilioClienteSeg: seguroContenedor.idDomicilioClienteSeg,
        subtotalClienteSeg: seguroContenedor.subtotalClienteSeg,

        //SAFELINK (SI NO HUBO RESPUESTA NUEVA SE CONSERVA LO QUE YA TENIA)
        tipoCambioMxnSeg: tipoCambioMxnVar,
        idSeguroSafelinkSeg:
          responseSafeLink?.data.data.id || seguroFound.idSeguroSafelinkSeg,
        numOperacionSafelinkSeg:
          responseSafeLink?.data.data.no_operacion ||
          seguroFound.numOperacionSafelinkSeg,
        numSeguridadSafelinkSeg:
          responseSafeLink?.data.data.no_seguridad ||
          seguroFound.numSeguridadSafelinkSeg,

        //CONDICIONES DE POLIZA
        condicionObligatoriaSafelinkSeg: condicionObligatoriaSafelinkSeg,
        transporteBuqueSafelinkSeg: transporteBuqueSafelinkSeg,
        rutasProgramadasSafelinkSeg: rutasProgramadasSafelinkSeg,
        caminosCuotaSafelinkSeg: caminosCuotaSafelinkSeg,
        telefonosCelularesSafelinkSeg: telefonosCelularesSafelinkSeg,
        sellosCandadosSafelinkSeg: sellosCandadosSafelinkSeg,
        revisionExhaustivaSafelinkSeg: revisionExhaustivaSafelinkSeg,
        dimensionesCapacidadSafelinkSeg: dimensionesCapacidadSafelinkSeg,
        estadiaSafelinkSeg: estadiaSafelinkSeg,
        sistemasMonitoreoSafelinkSeg: sistemasMonitoreoSafelinkSeg,
        monitoreoGpsSafelinkSeg: monitoreoGpsSafelinkSeg,
        textoDefaultSafelinkSeg: textoDefaultSafelinkSeg,

        subtotalProveedorSeg:
          responseSafeLink?.data.data.totalOperacion.subTotal ||
          seguroFound.subtotalProveedorSeg,
        ivaTotalProveedorSeg:
          responseSafeLink?.data.data.totalOperacion.montoIva ||
          seguroFound.ivaTotalProveedorSeg,
        totalProveedorSeg:
          responseSafeLink?.data.data.totalOperacion.importe ||
          seguroFound.totalProveedorSeg,
      };

      //CARGA
    } else {
      //SI ES DIFERENTE DE PESO MXN SE OBTIENE EL TIPO DE CAMBIO
      if (seguro.idMonedaSeg != 1) {
        costoMercanciaMxnVar = tipoCambioMxnVar * seguro.costoMercanciaSeg;
      } else {
        costoMercanciaMxnVar = seguro.costoMercanciaSeg;
      }

      //VERIFICAMOS SI LA SOLICITUD NECESITA MONITOREO ESPECIALIZADO
      const isMonitoreoEspecializadoSeg =
        await this.calcularMonitoreoEspecializado(
          seguro.idComoditySeg,
          seguro.idTransportistaSeg,
          costoMercanciaMxnVar,
          tipoCambioMxnVar,
        );

      //OBTENEMOS EL ATRIBUTO MARINE DE SAFELINK DE CARGA
      const { idAtributoMarineCarga, idOficinaProducto } =
        await this.getPolizaAutomaticaSafelinkCarga(
          seguro,
          tokenSafelink,
          beneficiarioFound.idBeneficiarioSafeLink,
          costoMercanciaMxnVar,
        );

      //OBTENEMOS LAS CONDICIONES DE LA POLIZA
      const {
        condicionObligatoriaSafelinkSeg,
        transporteBuqueSafelinkSeg,
        rutasProgramadasSafelinkSeg,
        caminosCuotaSafelinkSeg,
        telefonosCelularesSafelinkSeg,
        sellosCandadosSafelinkSeg,
        revisionExhaustivaSafelinkSeg,
        dimensionesCapacidadSafelinkSeg,
        estadiaSafelinkSeg,
        sistemasMonitoreoSafelinkSeg,
        monitoreoGpsSafelinkSeg,
        textoDefaultSafelinkSeg,
      } = await this.getCondicionesPolizaSafelink(
        idAtributoMarineCarga,
        seguro.idEstadoOrigenCoberturaSeg,
        seguro.idEstadoDestinoCoberturaSeg,
        seguro.idComoditySeg,
        tokenSafelink,
        seguroFound.idTipoSolicitudSeg,
      );

      //VERIFICAMOS SI LA SOLICITUD NO ESTA CERTIFICADA, SI NO ESTA SE MANDAN LOS DATOS A SAFELINK
      if (seguroFound.idEstatusSeg == 1) {
        const addSeguroSafeLinkCarga = {
          idEstadoOrigen: seguro.idEstadoOrigenCoberturaSeg,
          idEstadoDestino: seguro.idEstadoDestinoCoberturaSeg,
          idRazonSocial: process.env.ID_RAZON_SOCIAL_SAFELINK,
          idBeneficiario: beneficiarioFound.idBeneficiarioSafeLink,
          idTipoCambioFuturo: getTipoCambioSafeLink.data.data.id,
          idModalidad: seguro.idTransporteSeg,
          idAtributoMarine: idAtributoMarineCarga,
          idMoneda: 1,
          idTipoBienes: seguro.isMalEstadoMercanciaSeg,
          idUbicacionesBienes: seguro.idUbicacionBienesSeg,
          sumaAsegurada: costoMercanciaMxnVar,
          deducible: false,
          redondo: Boolean(seguro.isRedondoSeg),
          ciudadOrigen: seguro.municipioOrigenCoberturaSeg,
          ciudadDestino: seguro.municipioDestinoCoberturaSeg,
          fechaInicioCobertura: seguro.fechaCoberturaSeg,
          fechaFinCobertura: seguro.fechaLlegadaSeg,
          haveRc: null,
          idCommodity: seguro.idComoditySeg,
          descripcionCarga: seguro.mercanciaSeg,
          idPuertoAeropuertoOrigen: seguro.idPuertoCargaSeg,
          idPuertoAeropuertoDestino: seguro.idPuertoDescargaSeg,
          idBuque: seguro.idBuqueSeg,
          numViaje: seguro.numViajeBuqueSeg,
          idEstadoDestinoRedondo: Boolean(seguro.isRedondoSeg)
            ? seguro.idEstadoDestinoRedondoSeg
            : null,
          ciudadDestinoRedondo: Boolean(seguro.isRedondoSeg)
            ? seguro.municipioDestinoRedondoSeg
            : null,
          porcentajeIncrementable: seguro.incrementalSeg,
          mysafelink: process.env.ID_MY_SAFELINK,
          datosAdicionales: seguro.observacionSeg,
          ruta: seguro.rutaViajeSeg,
          referencias: seguro.numGuiaSeg,
          ventaClienteFinal: null,
        };

        try {
          //MANDAMOS DATOS PARA AGREGAR LA SOLICITUD DE CARGA
          responseSafeLink = await httpProveedor.post(
            `${process.env.URL_API_SAFELINK}/updateOperacion/${seguroFound.idSeguroSafelinkSeg}`,
            addSeguroSafeLinkCarga,
            {
              headers: {
                'Content-Type': 'application/json',
                'x-api-key': `${process.env.API_KEY_PRUEBAS_SAFELINK}`,
                Authorization: `Bearer ${tokenSafelink}`,
              },
            },
          );
        } catch (error) {
          this.throwErrorService.throwErrorService(
            'Obtenemos datos de safelink',
            error,
            HttpStatus.UNAUTHORIZED,
          );
        }
      }

      updateSeguro = {
        idTipoSolicitudSeg: idOficinaProducto,
        idClienteBaseSeg: seguro.idClienteBaseSeg,
        idBeneficiarioSeg: seguro.idBeneficiarioSeg,
        nomBeneficiarioDosSeg: seguro.nomBeneficiarioDosSeg,
        numGuiaSeg: seguro.numGuiaSeg,
        idTipoContenedorUnoSeg: seguro.idTipoContenedorUnoSeg,
        idTipoContenedorDosSeg: seguro.idTipoContenedorDosSeg,
        isRemolqueFullSeg: seguro.isRemolqueFullSeg,
        fechaCoberturaSeg: seguro.fechaCoberturaSeg,
        horaCoberturaSeg: seguro.horaCoberturaSeg,
        fechaLlegadaSeg: seguro.fechaLlegadaSeg,
        numContenedorUnoSeg: seguro.numContenedorUnoSeg,
        idTamanoContenedorUnoSeg: seguro.idTamanoContenedorUnoSeg,
        idSumaAseguradaContenedorUnoSeg: seguro.idSumaAseguradaContenedorUnoSeg,
        sumaAseguradaContenedorUnoSeg: seguro.sumaAseguradaContenedorUnoSeg,
        numContenedorDosSeg: seguro.numContenedorDosSeg,
        idTamanoContenedorDosSeg: seguro.idTamanoContenedorDosSeg,
        idSumaAseguradaContenedorDosSeg: seguro.idSumaAseguradaContenedorDosSeg,
        sumaAseguradaContenedorDosSeg: seguro.sumaAseguradaContenedorDosSeg,
        idTransportistaSeg: seguro.idTransportistaSeg,
        idLineaTransporteSeg: seguro.idLineaTransporteSeg,
        idVehiculoSeg: seguro.idVehiculoSeg,
        placasSeg: seguro.placasSeg,
        marcaSeg: seguro.marcaSeg,
        serieSeg: seguro.serieSeg,
        colorSeg: seguro.colorSeg,
        modeloSeg: seguro.modeloSeg,
        motorSeg: seguro.motorSeg,
        nomChoferSeg: seguro.nomChoferSeg,
        idTransporteSeg: seguro.idTransporteSeg,
        idBuqueSeg: seguro.idBuqueSeg,
        numViajeBuqueSeg: seguro.numViajeBuqueSeg,
        idEmbarqueSeg: seguro.idEmbarqueSeg,
        isGpsSeg: Boolean(seguro.isGpsSeg),
        isMalEstadoMercanciaSeg: Boolean(seguro.isMalEstadoMercanciaSeg),
        isContinuidadTransitoSeg: Boolean(seguro.isContinuidadTransitoSeg),
        idTrasladoSeg: seguro.idTrasladoSeg,
        idPaisOrigenSeg: seguro.idPaisOrigenSeg,
        idPaisOrigenCoberturaSeg: seguro.idPaisOrigenCoberturaSeg,
        idPaisDestinoCoberturaSeg: seguro.idPaisDestinoCoberturaSeg,
        idEstadoOrigenCoberturaSeg: seguro.idEstadoOrigenCoberturaSeg,
        idEstadoDestinoCoberturaSeg: seguro.idEstadoDestinoCoberturaSeg,
        municipioOrigenCoberturaSeg: seguro.municipioOrigenCoberturaSeg,
        municipioDestinoCoberturaSeg: seguro.municipioDestinoCoberturaSeg,
        isRedondoSeg: Boolean(seguro.isRedondoSeg),
        idPaisDestinoRedondoSeg: seguro.idPaisDestinoRedondoSeg,
        idEstadoDestinoRedondoSeg: seguro.idEstadoDestinoRedondoSeg,
        municipioDestinoRedondoSeg: seguro.municipioDestinoRedondoSeg,
        idUbicacionBienesSeg: seguro.idUbicacionBienesSeg,
        idPuertoCargaSeg: seguro.idPuertoCargaSeg,
        idPuertoDescargaSeg: seguro.idPuertoDescargaSeg,
        rutaViajeSeg: seguro.rutaViajeSeg,
        mercanciaSeg: seguro.mercanciaSeg,
        idComoditySeg: seguro.idComoditySeg,
        isCargaSobredimensionadaSeg: Boolean(
          seguro.isCargaSobredimensionadaSeg,
        ),
        isContenedorAseguradoSeg: Boolean(seguro.isContenedorAseguradoSeg),
        idEmpaqueSeg: seguro.idEmpaqueSeg,
        idMonedaSeg: 1,
        costoMercanciaSeg: costoMercanciaMxnVar,
        costoMercanciaMxnSeg: costoMercanciaMxnVar,
        isMonitoreoEspecializadoSeg: isMonitoreoEspecializadoSeg,
        incrementalSeg: seguro.incrementalSeg,
        observacionSeg: seguro.observacionSeg,
        idClienteSeg: seguro.idClienteSeg,
        idDomicilioClienteSeg: seguro.idDomicilioClienteSeg,

        //SAFELINK (SI NO HUBO RESPUESTA NUEVA SE CONSERVA LO QUE YA TENIA)
        tipoCambioMxnSeg: tipoCambioMxnVar,
        idSeguroSafelinkSeg:
          responseSafeLink?.data.data.id || seguroFound.idSeguroSafelinkSeg,
        numOperacionSafelinkSeg:
          responseSafeLink?.data.data.no_operacion ||
          seguroFound.numOperacionSafelinkSeg,
        numSeguridadSafelinkSeg:
          responseSafeLink?.data.data.no_seguridad ||
          seguroFound.numSeguridadSafelinkSeg,

        //CONDICIONES DE POLIZA
        condicionObligatoriaSafelinkSeg: condicionObligatoriaSafelinkSeg,
        transporteBuqueSafelinkSeg: transporteBuqueSafelinkSeg,
        rutasProgramadasSafelinkSeg: rutasProgramadasSafelinkSeg,
        caminosCuotaSafelinkSeg: caminosCuotaSafelinkSeg,
        telefonosCelularesSafelinkSeg: telefonosCelularesSafelinkSeg,
        sellosCandadosSafelinkSeg: sellosCandadosSafelinkSeg,
        revisionExhaustivaSafelinkSeg: revisionExhaustivaSafelinkSeg,
        dimensionesCapacidadSafelinkSeg: dimensionesCapacidadSafelinkSeg,
        estadiaSafelinkSeg: estadiaSafelinkSeg,
        sistemasMonitoreoSafelinkSeg: sistemasMonitoreoSafelinkSeg,
        monitoreoGpsSafelinkSeg: monitoreoGpsSafelinkSeg,
        textoDefaultSafelinkSeg: textoDefaultSafelinkSeg,

        subtotalProveedorSeg:
          responseSafeLink?.data.data.totalOperacion.subTotal ||
          seguroFound.subtotalProveedorSeg,
        ivaTotalProveedorSeg:
          responseSafeLink?.data.data.totalOperacion.montoIva ||
          seguroFound.ivaTotalProveedorSeg,
        totalProveedorSeg:
          responseSafeLink?.data.data.totalOperacion.importe ||
          seguroFound.totalProveedorSeg,
      };
    }

    const seguroUpdate = Object.assign(seguroFound, updateSeguro);
    const seguroSave = await this.segurosRepository.save(seguroUpdate);

    if (!seguroSave) {
      throw new HttpException(
        'Error al registrar',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'SEGUROS',
      idAccionB: 2,
      idRegistroB: idSeguro,
    };
    await this.bitacoraService.registerBitacora(bitacora);

    //SE REGRESA EL SEGURO ACTUALIZADO PARA MOSTRAR EL AVISO DE MONITOREO ESPECIALIZADO
    return this.findOne(idSeguro);
  }

  //UNA SOLICITUD DE CARGA NECESITA MONITOREO ESPECIALIZADO SI EL COMODITY ES DE LOS INDICADOS,
  //EL COSTO ES IGUAL O MAYOR A 25,000 USD (TIPO DE CAMBIO DE SAFELINK) Y LA TRANSPORTISTA LO REQUIERE
  async calcularMonitoreoEspecializado(
    idComodity: number | null,
    idTransportista: number | null,
    costoMercanciaMxn: number,
    tipoCambioUsd: number | null,
  ): Promise<boolean> {
    if (!(Number(idComodity) > 0) || !(Number(idTransportista) > 0))
      return false;

    if (
      !isMontoMonitoreoEspecializado(costoMercanciaMxn, Number(tipoCambioUsd))
    )
      return false;

    const [transportista] = await this.segurosRepository.query(
      `SELECT isMonitoreoEspecializadoT FROM transportistas WHERE idTransportista=?`,
      [Number(idTransportista)],
    );
    if (
      !transportista ||
      !Boolean(Number(transportista.isMonitoreoEspecializadoT))
    )
      return false;

    const [comodity] = await this.segurosRepository.query(
      `SELECT nomComodity FROM comodities WHERE idComodity=?`,
      [Number(idComodity)],
    );
    return isComodityMonitoreoEspecializado(comodity?.nomComodity);
  }

  //CORRIGE SOLO LOS DATOS QUE SE GUARDAN EN SAC Y NO INTERVIENEN EN LA POLIZA NI EN EL CALCULO.
  //LO DEMAS DE UN SEGURO CERTIFICADO SIGUE BLOQUEADO (VER update)
  async updateDatosComplementarios(
    idSeguro: number,
    datos: UpdateDatosComplementariosDto,
    idUsuarioReq: number,
  ) {
    const seguroFound = await this.segurosRepository.findOneBy({
      idSeguro: idSeguro,
    });

    if (!seguroFound) {
      throw new HttpException('El seguro no existe', HttpStatus.NOT_FOUND);
    }

    const permitidos =
      Number(seguroFound.idTipoSolicitudSeg) === 18018
        ? CAMPOS_COMPLEMENTARIOS_CONTENEDOR
        : CAMPOS_COMPLEMENTARIOS_CARGA;
    const enviados = Object.keys(datos).filter(
      (campo) => datos[campo] !== undefined,
    );
    const noPermitidos = enviados.filter(
      (campo) =>
        !permitidos.includes(campo as keyof UpdateDatosComplementariosDto),
    );

    if (noPermitidos.length > 0) {
      throw new HttpException(
        `Este tipo de seguro no tiene los campos: ${noPermitidos.join(', ')}`,
        HttpStatus.BAD_REQUEST,
      );
    }

    const cambios: Partial<Seguros> = {};
    for (const campo of permitidos) {
      if (datos[campo] !== undefined)
        cambios[campo] = String(datos[campo]).trim().toUpperCase();
    }

    if (Object.keys(cambios).length === 0) {
      throw new HttpException(
        'No hay datos para actualizar',
        HttpStatus.BAD_REQUEST,
      );
    }

    await this.segurosRepository.update({ idSeguro: idSeguro }, cambios);

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'SEGUROS',
      idAccionB: 2,
      idRegistroB: idSeguro,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }

  //CERTIFICA EN SAFELINK UN BORRADOR (ESTATUS 1). EL SEGURO QUEDA BLOQUEADO MIENTRAS TANTO: UNA SEGUNDA PETICION RESPONDE 409.
  //LA SUMA ASEGURADA Y EL TIPO DE CAMBIO SE TOMAN DEL SEGURO GUARDADO (ANTES SE TOMABAN DE LO QUE MANDABA LA PANTALLA)
  async certificarSafeLink(
    idSeguro: number,
    _seguro: UpdateSegurosDto,
    idUsuarioReq: number,
  ) {
    const dateTime = this.getFechaHoraHoy();

    const usuarioFound = await this.usuarioRepository.findOneBy({
      idUsuario: idUsuarioReq,
    });

    if (!usuarioFound) {
      throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
    }

    await ejecutarConBloqueo(
      this.segurosRepository.manager,
      async (manager) => {
        const seguroFound = await manager.findOne(Seguros, {
          where: { idSeguro: idSeguro },
          lock: BLOQUEO_SIN_ESPERA,
        });

        if (!seguroFound) {
          throw new HttpException('El seguro no existe', HttpStatus.NOT_FOUND); //codigo 404
        }

        if (
          Number(seguroFound.idEstatusSeg) !== SegurosService.ESTATUS_BORRADOR
        ) {
          throw new HttpException(
            'Solo se puede certificar un borrador que aún no esté certificado',
            HttpStatus.CONFLICT,
          );
        }

        //OBTENEMOS LOS DATOS DEL BENEFICIARIO
        const beneficiarioFound = await this.beneficiarioRepository.findOneBy({
          idBeneficiario: seguroFound.idBeneficiarioSeg,
        });

        if (!beneficiarioFound) {
          throw new HttpException(
            'Beneficiario no encontrado',
            HttpStatus.NOT_FOUND,
          );
        }

        //OBTENEMOS EL TOKEN DE SAFELINK
        const tokenSafelink =
          await this.getTokenSafeLinkService.getTokenSafeLink(usuarioFound);

        //CORREO AL QUE SE MANDARA CERTIFICADO
        const emails = [process.env.EMAIL_PERSONAL_SAC];

        try {
          //CERTIFICAMOS LA SOLICUTUD
          await httpProveedor.post(
            `${process.env.URL_API_SAFELINK}/certificarOperacion/${seguroFound.idSeguroSafelinkSeg}`,
            emails,
            {
              headers: {
                'Content-Type': 'application/json',
                'x-api-key': `${process.env.API_KEY_SAFELINK}`,
                Authorization: `Bearer ${tokenSafelink}`,
              },
            },
          );
        } catch (error) {
          this.throwErrorService.throwErrorService(
            'Certificar draft',
            error,
            HttpStatus.UNAUTHORIZED,
          );
        }

        const tipoCambio = Number(seguroFound.tipoCambioMxnSeg);
        let sumaAseguradaContenedorUno = 0,
          sumaAseguradaContenedorDos = 0;

        //CONTENEDOR: SIEMPRE LLEVA LA SUMA DEL CONTENEDOR. CARGA: SOLO SI EL CONTENEDOR VA ASEGURADO
        if (
          seguroFound.idTipoSolicitudSeg == 18018 ||
          seguroFound.isContenedorAseguradoSeg
        ) {
          sumaAseguradaContenedorUno =
            Number(seguroFound.sumaAseguradaContenedorUnoSeg) * tipoCambio;

          if (
            seguroFound.idTipoSolicitudSeg != 18018 &&
            seguroFound.isRemolqueFullSeg
          ) {
            sumaAseguradaContenedorDos =
              Number(seguroFound.sumaAseguradaContenedorDosSeg) * tipoCambio;
          }
        }

        const updateSeguro: Partial<Seguros> =
          seguroFound.idTipoSolicitudSeg == 18018
            ? {
                idEstatusSeg: SegurosService.ESTATUS_CERTIFICADO,
                fechaCertificadoSeg: dateTime,
                sumaAseguradaContenedorUnoSeg: sumaAseguradaContenedorUno,
              }
            : {
                idEstatusSeg: SegurosService.ESTATUS_CERTIFICADO,
                fechaCertificadoSeg: dateTime,
                sumaAseguradaContenedorUnoSeg: sumaAseguradaContenedorUno,
                sumaAseguradaContenedorDosSeg: sumaAseguradaContenedorDos,
              };

        await manager.update(Seguros, { idSeguro: idSeguro }, updateSeguro);
      },
    );

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'SEGUROS',
      idAccionB: 7,
      idRegistroB: idSeguro,
    };
    await this.bitacoraService.registerBitacora(bitacora);

    return 'ok';
  }

  //CALCULA Y GUARDA LO QUE SE COBRA AL CLIENTE. DE LA PANTALLA SOLO SE TOMA LO QUE CAPTURA EL PERSONAL
  async saveCalculoCostos(
    idSeguro: number,
    captura: SaveCalculoDto,
    idUsuarioReq: number,
  ) {
    const seguroFound = await this.segurosRepository.findOneBy({
      idSeguro: idSeguro,
    });

    if (!seguroFound) {
      throw new HttpException('El seguro no existe', HttpStatus.NOT_FOUND); //codigo 404
    }

    //SOLO CERTIFICADOS, O CALCULADOS QUE AUN NO SE FACTURAN
    const estatus = Number(seguroFound.idEstatusSeg);
    if (
      ![
        SegurosService.ESTATUS_CERTIFICADO,
        SegurosService.ESTATUS_CALCULADO,
      ].includes(estatus) ||
      Number(seguroFound.idFacturaSeg) !== 0
    ) {
      throw new HttpException(
        'Solo se puede calcular un seguro certificado que no esté facturado',
        HttpStatus.CONFLICT,
      );
    }

    const { costoMonitoreo, ...costos } =
      Number(seguroFound.idTipoSolicitudSeg) === 18018
        ? this.calcularContenedor(seguroFound, captura)
        : await this.calcularCarga(seguroFound, captura);

    //SI CAMBIO LA CONFIGURACION (EJ. EL COSTO MINIMO) DESPUES DE ABRIR LA PANTALLA, NO SE GUARDA UN IMPORTE DISTINTO AL QUE SE MOSTRO
    if (
      Math.abs(costos.totalClienteSeg - Number(captura.totalClienteSeg)) > 0.01
    ) {
      throw new HttpException(
        'El importe cambió, actualiza la página y vuelve a ejecutar el cálculo',
        HttpStatus.CONFLICT,
      );
    }

    const idCotizacionSeg = await this.validarCotizacionCalculo(
      Number(captura.idCotizacionSeg ?? 0),
      costos,
      Number(seguroFound.idTipoSolicitudSeg) === 18018,
    );

    await this.segurosRepository.manager.transaction(async (manager) => {
      //ACTUALIZAMOS EL ESTADO DE COTIZACION A PROCESADA
      if (idCotizacionSeg !== 0) {
        await manager.update(
          Cotizaciones,
          { idCotizacion: idCotizacionSeg },
          { idEstatusCot: 3 },
        );
      }

      await manager.save(
        Object.assign(seguroFound, {
          ...costos,
          idCotizacionSeg,
          costoMonitoreoSatelitalSeg: costoMonitoreo,
          idEstatusSeg: SegurosService.ESTATUS_CALCULADO,
        }),
      );
    });

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'SEGUROS',
      idAccionB: 9,
      idRegistroB: idSeguro,
    };
    await this.bitacoraService.registerBitacora(bitacora);

    return 'ok';
  }

  private async calcularCarga(
    seguro: Seguros,
    captura: SaveCalculoDto,
  ): Promise<CostosCalculados & { costoMonitoreo: number }> {
    if (!(Number(seguro.costoMercanciaMxnSeg) > 0)) {
      throw new HttpException(
        'El seguro no tiene costo de mercancía',
        HttpStatus.CONFLICT,
      );
    }

    const [empresaFound, clienteFound, [distribuidor]] = await Promise.all([
      this.empresaRepository.findOneBy({ idEmpresa: 1 }),
      this.clienteRepository.findOneBy({ idCliente: seguro.idClienteSeg }),
      this.segurosRepository.query(
        `SELECT MAX(d.costoMinimoSafelinkD) AS costoMinimo FROM distribuidor_cliente dc
         INNER JOIN distribuidores d ON dc.idDistribuidorDC=d.idDistribuidor
         WHERE dc.idClienteDC=? AND d.costoMinimoSafelinkD>0`,
        [seguro.idClienteSeg],
      ),
    ]);

    if (!empresaFound || !clienteFound) {
      throw new HttpException(
        'No se encontró la empresa o el cliente del seguro',
        HttpStatus.NOT_FOUND,
      );
    }

    //MONITOREO SATELITAL: SOLO EN CARGA CON MONITOREO ACTIVO; EL COSTO DEBE SER EL VIGENTE DE LA EMPRESA
    const llevaMonitoreo =
      seguro.isMonitoreoSatelitalSeg &&
      SegurosService.TIPOS_CARGA.includes(Number(seguro.idTipoSolicitudSeg));
    const costoMonitoreo = llevaMonitoreo
      ? Number(empresaFound.costoMonitoreoSatelitalE ?? 0)
      : 0;

    if (
      llevaMonitoreo &&
      Math.abs(
        Number(captura.costoMonitoreoSatelitalSeg ?? 0) - costoMonitoreo,
      ) > 0.009
    ) {
      throw new HttpException(
        'El costo del monitoreo satelital cambió, vuelve a ejecutar el cálculo',
        HttpStatus.CONFLICT,
      );
    }

    return {
      costoMonitoreo,
      ...calcularCostosCarga({
        costoMercanciaMxn: Number(seguro.costoMercanciaMxnSeg),
        cuota: Number(captura.cuotaCapturada ?? 0),
        primaNeta: Number(captura.primaNetaCapturada ?? 0),
        costoMinimo: obtenerCostoMinimoCarga(
          distribuidor?.costoMinimo,
          clienteFound.costoMinimoSafelinkC,
          empresaFound.costoMinimoCargaSafeSacE,
        ),
        costoMonitoreo,
        porcentajeIva: Number(seguro.ivaAsignadoSeg),
      }),
    };
  }

  private calcularContenedor(
    seguro: Seguros,
    captura: SaveCalculoDto,
  ): CostosCalculados & { costoMonitoreo: number } {
    const costoContenedor = Number(captura.costoContenedorCapturado ?? 0);

    if (!(costoContenedor > 0)) {
      throw new HttpException(
        'El costo del contenedor debe ser mayor a 0',
        HttpStatus.BAD_REQUEST,
      );
    }

    return {
      costoMonitoreo: 0,
      ...calcularCostosContenedor({
        costoContenedor,
        idMoneda: Number(captura.idMonedaCapturada ?? 1),
        tipoCambio: Number(seguro.tipoCambioMxnSeg),
        porcentajeIva: Number(seguro.ivaAsignadoSeg),
      }),
    };
  }

  //VAL-01: REGLAS DE CAPTURA (IGUALES A LAS DE LA PANTALLA) Y CLIENTE NO BLOQUEADO. RESPONDE 400 CON TODOS LOS ERRORES
  private async validarCaptura(
    seguros: Record<string, any>[],
    esAlta: boolean,
  ) {
    if (!seguros.length) {
      throw new HttpException(
        'No se recibió ningún seguro',
        HttpStatus.BAD_REQUEST,
      );
    }

    const anioActual = new Date().getFullYear();
    const errores = new Set<string>();

    for (const s of seguros) {
      const lista =
        Number(s.idTipoSolicitudSeg) === TIPO_SOLICITUD_CONTENEDOR
          ? validarCapturaContenedor(s, esAlta)
          : validarCapturaCarga(s, anioActual);
      lista.forEach((error) => errores.add(error));
    }

    //LA PANTALLA NO DEJA ELEGIR UN CLIENTE BLOQUEADO (idEstatusC 2)
    const idsClientes = [
      ...new Set(
        seguros.map((s) => Number(s.idClienteSeg)).filter((id) => id > 0),
      ),
    ];
    if (idsClientes.length) {
      const bloqueados = await this.clienteRepository.find({
        where: { idCliente: In(idsClientes), idEstatusC: 2 },
      });
      bloqueados.forEach((cliente) =>
        errores.add(`El cliente ${cliente.nomCliente} está bloqueado`),
      );
    }

    if (errores.size) {
      throw new BadRequestException([...errores]);
    }
  }

  //LA COTIZACION SOLO SE LIGA AL SEGURO SI SE RESPETO LO QUE SE COTIZO; SI NO, SE REGRESA 0
  private async validarCotizacionCalculo(
    idCotizacion: number,
    costos: CostosCalculados,
    esContenedor: boolean,
  ): Promise<number> {
    if (idCotizacion === 0) return 0;

    const cotizacionFound = await this.cotizacionesRepository.findOneBy({
      idCotizacion,
    });

    if (!cotizacionFound) {
      throw new HttpException('La cotizacion no existe', HttpStatus.NOT_FOUND); //codigo 404
    }

    //CARGA: SE COMPARA LA CUOTA. CONTENEDOR: SE COMPARA EL COSTO CON LOS TRES TIPOS DE CONTENEDOR.
    //SE DECIDE POR EL TIPO DEL SEGURO: UNA COTIZACION INTEGRAL (TIPO 3) TRAE CUOTA DE CARGA Y COSTOS DE CONTENEDOR
    //(ANTES SE DECIDIA POR EL TIPO DE COTIZACION Y LA INTEGRAL APLICADA A UNA CARGA SE COMPARABA CONTRA CONTENEDORES)
    const coincide = !esContenedor
      ? cotizacionFound.cuotaSeguroCot !== null &&
        Number(cotizacionFound.cuotaSeguroCot) ===
          costos.cuotaAsignadaClienteSeg
      : [
          cotizacionFound.costoContenedorSecoCot,
          cotizacionFound.costoContenedorRefrigeradoCot,
          cotizacionFound.costoContenedorIsotanqueCot,
        ].some(
          (costo) =>
            costo !== null && Number(costo) === costos.subtotalClienteSeg,
        );

    return coincide ? idCotizacion : 0;
  }

  async fijarSeguro(idSeguro: number) {
    const seguroFound = await this.segurosRepository.findOneBy({
      idSeguro: idSeguro,
    });

    if (!seguroFound) {
      throw new HttpException('El seguro no existe', HttpStatus.NOT_FOUND); //codigo 404
    }

    //ACTUALIZAMOS EL DATO DE FIJAR O NO
    await this.segurosRepository.update(
      {
        idSeguro: idSeguro,
      }, // Criterio: donde el ID esté en la lista userIds
      { isFijoSeg: !seguroFound.isFijoSeg }, // Valores a actualizar
    );

    return !seguroFound.isFijoSeg;
  }

  async monitoreoSatelital(idSeguro: number) {
    const seguroFound = await this.segurosRepository.findOneBy({
      idSeguro: idSeguro,
    });

    if (!seguroFound) {
      throw new HttpException('El seguro no existe', HttpStatus.NOT_FOUND); //codigo 404
    }

    //SOLO SEGUROS DE CARGA (ESTANDAR Y DEDUCIBLE 0)
    if (
      !SegurosService.TIPOS_CARGA.includes(
        Number(seguroFound.idTipoSolicitudSeg),
      )
    ) {
      throw new HttpException(
        'El monitoreo satelital solo aplica para seguros de carga',
        HttpStatus.CONFLICT,
      );
    }

    //SOLO CERTIFICADOS SIN CALCULAR NI FACTURAR: DESPUES YA NO CUADRARIAN LOS IMPORTES
    if (
      Number(seguroFound.idEstatusSeg) !== 2 ||
      Number(seguroFound.idFacturaSeg) !== 0
    ) {
      throw new HttpException(
        'Solo se puede modificar el monitoreo satelital en seguros certificados sin calcular',
        HttpStatus.CONFLICT,
      );
    }

    //ACTUALIZAMOS EL DATO DEL MONITOREO SATELITAL
    await this.segurosRepository.update(
      {
        idSeguro: idSeguro,
      }, // Criterio: donde el ID esté en la lista userIds
      { isMonitoreoSatelitalSeg: !seguroFound.isMonitoreoSatelitalSeg }, // Valores a actualizar
    );

    return !seguroFound.isMonitoreoSatelitalSeg;
  }

  //ENVIA A SAFELINK UNA SOLICITUD (ESTATUS 0). EL SEGURO QUEDA BLOQUEADO MIENTRAS TANTO: UNA SEGUNDA PETICION RESPONDE 409
  //Y NO SE CREA OTRO BORRADOR EN SAFELINK
  async sendSolicitudSafeLink(idSeguro: number, idUsuarioReq: number) {
    await ejecutarConBloqueo(this.segurosRepository.manager, (manager) =>
      this.enviarSolicitudSafeLink(manager, idSeguro, idUsuarioReq),
    );

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'SEGUROS',
      idAccionB: 7,
      idRegistroB: idSeguro,
    };
    await this.bitacoraService.registerBitacora(bitacora);

    return 'ok';
  }

  private async enviarSolicitudSafeLink(
    manager: EntityManager,
    idSeguro: number,
    idUsuarioReq: number,
  ) {
    let tipoCambioMxnVar: number | null = null;
    let sendSeguroSafeLink: any,
      sumaAseguradaContenedor: number = 0,
      sumaAseguradaContenedorDos: number = 0;
    let updateSeguro: any;

    //OBTENEMOS LA FECHA DE HOY EN FORMATO AAAA/MM/DD
    const today = this.getFechaHoy();
    const dateTime = this.getFechaHoraHoy();

    const usuarioFound = await this.usuarioRepository.findOneBy({
      idUsuario: idUsuarioReq,
    });

    if (!usuarioFound) {
      throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
    }

    const seguroFound = await manager.findOne(Seguros, {
      where: { idSeguro: idSeguro },
      lock: BLOQUEO_SIN_ESPERA,
    });

    if (!seguroFound) {
      throw new HttpException('El seguro no existe', HttpStatus.NOT_FOUND); //codigo 404
    }

    if (Number(seguroFound.idEstatusSeg) !== SegurosService.ESTATUS_SOLICITUD) {
      throw new HttpException(
        'La solicitud ya se envió a Safelink',
        HttpStatus.CONFLICT,
      );
    }

    //OBTENEMOS LOS DATOS DEL BENEFICIARIO
    const beneficiarioFound = await this.beneficiarioRepository.findOneBy({
      idBeneficiario: seguroFound.idBeneficiarioSeg,
    });

    if (!beneficiarioFound) {
      throw new HttpException(
        'Beneficiario no encontrado',
        HttpStatus.NOT_FOUND,
      );
    }

    //OBTENEMOS EL TOKEN DE SAFELINK
    const tokenSafelink =
      await this.getTokenSafeLinkService.getTokenSafeLink(usuarioFound);

    let getTipoCambioSafeLink: any;
    try {
      getTipoCambioSafeLink = await httpProveedor.get(
        `${process.env.URL_API_SAFELINK}/getTipoCambio/date/${today}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': `${process.env.API_KEY_SAFELINK}`,
            Authorization: `Bearer ${tokenSafelink}`,
          },
        },
      );
    } catch (error) {
      this.throwErrorService.throwErrorService(
        'Obtenemos datos de safelink',
        error,
        HttpStatus.UNAUTHORIZED,
      );
    }

    tipoCambioMxnVar = Number(getTipoCambioSafeLink.data.data.tipo_cambio);

    //VERIFICAMOS QUE TIPO DE SOLICITUD VAMOS A EDITAR
    //CONTENEDOR
    if (seguroFound.idTipoSolicitudSeg == 18018) {
      sumaAseguradaContenedor =
        Number(seguroFound.sumaAseguradaContenedorUnoSeg) * tipoCambioMxnVar;

      //OBTENEMOS EL ATRIBUTO MARINE DEL CONTENEDOR DE SAFELINK
      const idAtributoMarineContenedor =
        await this.getAtributoMarineSafelinkContenedor(
          Number(seguroFound.idTipoContenedorUnoSeg),
          sumaAseguradaContenedor,
          seguroFound,
          tokenSafelink,
          beneficiarioFound.idBeneficiarioSafeLink,
        );

      sendSeguroSafeLink = {
        idEstadoOrigen: seguroFound.idEstadoOrigenCoberturaSeg,
        idEstadoDestino: seguroFound.idEstadoDestinoCoberturaSeg,
        idRazonSocial: process.env.ID_RAZON_SOCIAL_SAFELINK,
        idBeneficiario: beneficiarioFound.idBeneficiarioSafeLink,
        idTipoCambioFuturo: getTipoCambioSafeLink.data.data.id,
        idModalidad: seguroFound.idTransporteSeg,
        idAtributoMarine: idAtributoMarineContenedor,
        idMoneda: 1,
        idUbicacionesBienes: seguroFound.idUbicacionBienesSeg,
        sumaAsegurada: sumaAseguradaContenedor,
        deducible: false,
        redondo: Boolean(seguroFound.isRedondoSeg),
        ciudadOrigen: seguroFound.municipioOrigenCoberturaSeg,
        ciudadDestino: seguroFound.municipioDestinoCoberturaSeg,
        fechaInicioCobertura: seguroFound.fechaCoberturaSeg,
        fechaFinCobertura: seguroFound.fechaLlegadaSeg,
        idTipoContenedor: seguroFound.idTipoContenedorUnoSeg,
        idTamanioContenedor: seguroFound.idTamanoContenedorUnoSeg,
        numContenedor: seguroFound.numContenedorUnoSeg,
        idPuertoAeropuertoOrigen: seguroFound.idPuertoCargaSeg,
        idPuertoAeropuertoDestino: seguroFound.idPuertoDescargaSeg,
        idBuque: seguroFound.idBuqueSeg,
        numViaje: seguroFound.numViajeBuqueSeg,
        idEstadoDestinoRedondo: Boolean(seguroFound.isRedondoSeg)
          ? seguroFound.idEstadoDestinoRedondoSeg
          : null,
        ciudadDestinoRedondo: Boolean(seguroFound.isRedondoSeg)
          ? seguroFound.municipioDestinoRedondoSeg
          : null,
        datosAdicionales: seguroFound.observacionSeg,
        ruta: seguroFound.rutaViajeSeg,
        referencias: seguroFound.numGuiaSeg,
        ventaClienteFinal: null,
      };

      //CARGA
    } else {
      //OBTENEMOS EL ATRIBUTO MARINE DE SAFELINK DE CARGA
      const { idAtributoMarineCarga, idOficinaProducto } =
        await this.getPolizaAutomaticaSafelinkCarga(
          seguroFound,
          tokenSafelink,
          beneficiarioFound.idBeneficiarioSafeLink,
          Number(seguroFound.costoMercanciaMxnSeg),
        );

      //LA SUMA DEL CONTENEDOR ASEGURADO SE CONVIERTE A PESOS, IGUAL QUE AL CERTIFICAR (ANTES QUEDABA EN 0)
      if (seguroFound.isContenedorAseguradoSeg) {
        sumaAseguradaContenedor =
          Number(seguroFound.sumaAseguradaContenedorUnoSeg) * tipoCambioMxnVar;
        if (seguroFound.isRemolqueFullSeg) {
          sumaAseguradaContenedorDos =
            Number(seguroFound.sumaAseguradaContenedorDosSeg) *
            tipoCambioMxnVar;
        }
      }

      sendSeguroSafeLink = {
        idEstadoOrigen: seguroFound.idEstadoOrigenCoberturaSeg,
        idEstadoDestino: seguroFound.idEstadoDestinoCoberturaSeg,
        idRazonSocial: process.env.ID_RAZON_SOCIAL_SAFELINK,
        idBeneficiario: beneficiarioFound.idBeneficiarioSafeLink,
        idTipoCambioFuturo: getTipoCambioSafeLink.data.data.id,
        idModalidad: seguroFound.idTransporteSeg,
        idAtributoMarine: idAtributoMarineCarga,
        idMoneda: 1,
        idTipoBienes: Boolean(seguroFound.isMalEstadoMercanciaSeg) ? 1 : 2,
        idUbicacionesBienes: seguroFound.idUbicacionBienesSeg,
        sumaAsegurada: seguroFound.costoMercanciaMxnSeg,
        deducible: seguroFound.idTipoSolicitudSeg === 18013 ? true : false,
        redondo: Boolean(seguroFound.isRedondoSeg),
        ciudadOrigen: seguroFound.municipioOrigenCoberturaSeg,
        ciudadDestino: seguroFound.municipioDestinoCoberturaSeg,
        fechaInicioCobertura: seguroFound.fechaCoberturaSeg,
        fechaFinCobertura: seguroFound.fechaLlegadaSeg,
        haveRc: null,
        idCommodity: seguroFound.idComoditySeg,
        descripcionCarga: seguroFound.mercanciaSeg,
        idPuertoAeropuertoOrigen: seguroFound.idPuertoCargaSeg,
        idPuertoAeropuertoDestino: seguroFound.idPuertoDescargaSeg,
        idBuque: seguroFound.idBuqueSeg,
        numViaje: seguroFound.numViajeBuqueSeg,
        idEstadoDestinoRedondo: Boolean(seguroFound.isRedondoSeg)
          ? seguroFound.idEstadoDestinoRedondoSeg
          : null,
        ciudadDestinoRedondo: Boolean(seguroFound.isRedondoSeg)
          ? seguroFound.municipioDestinoRedondoSeg
          : null,
        porcentajeIncrementable: seguroFound.incrementalSeg,
        mysafelink: process.env.ID_MY_SAFELINK,
        datosAdicionales: seguroFound.observacionSeg,
        ruta: seguroFound.rutaViajeSeg,
        referencias: seguroFound.numGuiaSeg,
        ventaClienteFinal: null,
      };
    }

    let responseSafeLink: any;
    try {
      //MANDAMOS DATOS PARA AGREGAR LA SOLICITUD
      responseSafeLink = await httpProveedor.post(
        `${process.env.URL_API_SAFELINK}/genDraft`,
        sendSeguroSafeLink,
        {
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': `${process.env.API_KEY_SAFELINK}`,
            Authorization: `Bearer ${tokenSafelink}`,
          },
        },
      );
    } catch (error) {
      this.throwErrorService.throwErrorService(
        'Obtenemos datos de safelink',
        error,
        HttpStatus.UNAUTHORIZED,
      );
    }

    updateSeguro = {
      idMonedaSeg: 1,
      sumaAseguradaContenedorUnoSeg: sumaAseguradaContenedor,
      ...(seguroFound.idTipoSolicitudSeg == 18018
        ? {}
        : { sumaAseguradaContenedorDosSeg: sumaAseguradaContenedorDos }),
      //ANTES SE ASIGNABA A "tipoCambioMxnVar", QUE NO ES UNA COLUMNA, Y EL TIPO DE CAMBIO NO SE GUARDABA
      tipoCambioMxnSeg: tipoCambioMxnVar,
      //SAFELINK
      idEstatusSeg: 2,
      idSeguroSafelinkSeg: responseSafeLink.data.data.id,
      numOperacionSafelinkSeg: responseSafeLink.data.data.no_operacion,
      numSeguridadSafelinkSeg: responseSafeLink.data.data.no_seguridad,
      fechaCertificadoSeg: dateTime,

      subtotalProveedorSeg: responseSafeLink.data.data.totalOperacion.subTotal,
      ivaTotalProveedorSeg: responseSafeLink.data.data.totalOperacion.montoIva,
      totalProveedorSeg: responseSafeLink.data.data.totalOperacion.importe,
    };

    await manager.update(Seguros, { idSeguro: idSeguro }, updateSeguro);
  }

  async downloadCertificadoPdf(idSeguroSafeLink: number, idUsuarioReq: number) {
    const usuarioFound = await this.usuarioRepository.findOneBy({
      idUsuario: idUsuarioReq,
    });

    if (!usuarioFound) {
      throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
    }

    const tokenSafelink =
      await this.getTokenSafeLinkService.getTokenSafeLink(usuarioFound);

    try {
      const responseSafeLink = await httpProveedor.get(
        `${process.env.URL_API_SAFELINK}/getPdf/${Number(idSeguroSafeLink)}`,
        {
          responseType: 'arraybuffer',
          headers: {
            'x-api-key': process.env.API_KEY_SAFELINK,
            Authorization: `Bearer ${tokenSafelink}`,
          },
        },
      );

      return responseSafeLink.data;
    } catch (error) {
      this.throwErrorService.throwErrorService(
        'Obtenemos datos de safelink',
        error,
        HttpStatus.UNAUTHORIZED,
      );
    }
  }

  //SOLO SE ELIMINA UNA SOLICITUD (ESTATUS 0) SIN FACTURA, IGUAL QUE EN LA PANTALLA. LA CONDICION VA EN EL MISMO DELETE
  async remove(id: number, idUsuarioReq: number) {
    const seguroFound = await this.segurosRepository.findOneBy({
      idSeguro: id,
    });

    if (!seguroFound) {
      throw new HttpException('El seguro no existe', HttpStatus.NOT_FOUND); //codigo 404
    }

    const resultado = await this.segurosRepository.delete({
      idSeguro: id,
      idEstatusSeg: SegurosService.ESTATUS_SOLICITUD,
      idFacturaSeg: 0,
    });

    if (!resultado.affected) {
      throw new HttpException(
        'Solo se puede eliminar una solicitud que no se haya enviado a Safelink',
        HttpStatus.CONFLICT,
      );
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'SEGUROS',
      idAccionB: 5,
      idRegistroB: id,
    };
    await this.bitacoraService.registerBitacora(bitacora);

    return 'ok';
  }

  //COMPLEMENTOS
  //GUARDAMOS EL SEGURO SOLO LO GUARDA
  async createSeguro(seguro: CreateSegurosDto, idUsuarioReq: number) {
    //GUARDAMOS LA SOLICITUD DE SEGURO
    const newSeguro = this.segurosRepository.create(seguro);
    const seguroSave = await this.segurosRepository.save(newSeguro);

    if (!seguroSave) {
      throw new HttpException(
        'Error al registrar el seguro',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'SEGUROS',
      idAccionB: 1,
      idRegistroB: seguroSave.idSeguro,
    };

    await this.bitacoraService.registerBitacora(bitacora);

    return Number(seguroSave.idSeguro);
  }

  //HACEMOS EL PROCESO DE UN CONTENEDOR
  async procesoContenedor(seguro: any, empresaFound: Empresa) {
    //VERIFICAMOS SI EL CONTENEDOR UNO ES SECA O REFRIGERADA
    //SECA
    if (seguro.idTipoContenedorUnoSeg == 1) {
      //COSTO CONTENEDOR SECO UNO PARA CLIENTE
      seguro.costoContenedorUnoClienteSeg = Number(
        empresaFound.costoContenedorSecoSafeSacE,
      );
      seguro.subtotalClienteSeg = Number(
        empresaFound.costoContenedorSecoSafeSacE,
      );

      //REFRIGERADA
    } else if (seguro.idTipoContenedorUnoSeg == 4) {
      //COSTO CONTENEDOR REFRIGERADO PARA CLIENTE
      seguro.costoContenedorUnoClienteSeg = Number(
        empresaFound.costoContenedorRefrigeradoSafeSacE,
      );
      seguro.subtotalClienteSeg = Number(
        empresaFound.costoContenedorRefrigeradoSafeSacE,
      );

      //ISOTANQUE
    } else if (seguro.idTipoContenedorUnoSeg == 5) {
      //COSTO CONTENEDOR ISOTANQUE PARA CLIENTE
      seguro.costoContenedorUnoClienteSeg = Number(
        empresaFound.costoContenedorIsotanqueSafeSacE,
      );
      seguro.subtotalClienteSeg = Number(
        empresaFound.costoContenedorIsotanqueSafeSacE,
      );
    }

    return seguro;
  }

  //OBTENEMOS EL ATRIBUTO MARINE PARA LA CARGA
  async getPolizaAutomaticaSafelinkCarga(
    seguro: any,
    tokenSafelink: string,
    idBeneficiarioSafelink: number,
    costoMercanciaMxnVar: number,
  ) {
    const poliza = {
      idOficinaProducto: 17980,
      idRazonSocial: process.env.ID_RAZON_SOCIAL_SAFELINK,
      idBeneficiario: idBeneficiarioSafelink,
      idMoneda: 1,
      sumaAsegurada: costoMercanciaMxnVar,
      idModalidad: seguro.idTransporteSeg,
      idEstadoDestino: seguro.idEstadoDestinoCoberturaSeg,
      idEstadoOrigen: seguro.idEstadoOrigenCoberturaSeg,
      idCommodity: seguro.idComoditySeg,
    };

    try {
      const response = await httpProveedor.post(
        `${process.env.URL_API_SAFELINK}/getPolizaAutomatica`,
        poliza,
        {
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': `${process.env.API_KEY_SAFELINK}`,
            Authorization: `Bearer ${tokenSafelink}`,
          },
        },
      );

      return {
        idOficinaProducto: Boolean(response.data.payload.atributo.is_deducible)
          ? 18013
          : 17980,
        idAtributoMarineCarga: response.data.payload.atributo.id,
      };
    } catch (error) {
      this.throwErrorService.throwErrorService(
        'Obtenemos los datos de findAtributoCarga',
        error,
        HttpStatus.UNAUTHORIZED,
      );
    }
  }

  //OBTENEMOS EL ATRIBUTO MARINE PARA EL CONTENEDOR
  async getAtributoMarineSafelinkContenedor(
    idTipoContenedorSafeLink: number,
    sumaAseguradaContenedor: number,
    seguro: any,
    tokenSafelink: string,
    idBeneficiarioSafelink: number,
  ) {
    try {
      const response = await httpProveedor.get(
        `${process.env.URL_API_SAFELINK}/findAtributoMarine`,
        {
          params: {
            idOficinaProducto: 18018,
            idMoneda: 1,
            idTipoContenedor: idTipoContenedorSafeLink,
            sumaAsegurada: sumaAseguradaContenedor,
            idBeneficiario: idBeneficiarioSafelink,
            idPaisOrigen: seguro.idPaisOrigenCoberturaSeg,
            idPaisDestino: seguro.idPaisDestinoCoberturaSeg,
          },
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': `${process.env.API_KEY_SAFELINK}`,
            Authorization: `Bearer ${tokenSafelink}`,
          },
        },
      );

      return response.data.atributo.id;
    } catch (error) {
      this.throwErrorService.throwErrorService(
        'Obtenemos el findAtributoContenedor',
        error,
        HttpStatus.UNAUTHORIZED,
      );
    }
  }

  //OBTENEMOS LAS CODICIONES DE LA POLIZA PARA LA CARGA
  async getCondicionesPolizaSafelink(
    idAtributoMarine: number,
    idEstadoOrigen: number,
    idEstadoDestino: number,
    idCommodity: number,
    tokenSafelink: string,
    idTipoSolicitud: number,
  ) {
    let body: any;
    if (idTipoSolicitud === 18018) {
      body = {
        idAtributoMarine: idAtributoMarine,
        idRazonSocial: process.env.ID_RAZON_SOCIAL_SAFELINK,
        idEstadoOrigen: idEstadoOrigen,
        idEstadoDestino: idEstadoDestino,
      };
    } else {
      body = {
        idAtributoMarine: idAtributoMarine,
        idRazonSocial: process.env.ID_RAZON_SOCIAL_SAFELINK,
        idEstadoOrigen: idEstadoOrigen,
        idEstadoDestino: idEstadoDestino,
        idCommodity: idCommodity,
      };
    }

    try {
      const response = await httpProveedor.post(
        `${process.env.URL_API_SAFELINK}/getCondicionesPoliza`,
        body,
        {
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': `${process.env.API_KEY_SAFELINK}`,
            Authorization: `Bearer ${tokenSafelink}`,
          },
        },
      );

      return {
        condicionObligatoriaSafelinkSeg:
          response.data.condicionesGenerales.condicion_obligatoria,
        transporteBuqueSafelinkSeg:
          response.data.condicionesGenerales.transporte_buque,
        rutasProgramadasSafelinkSeg:
          response.data.condicionesGenerales.rutas_programadas,
        caminosCuotaSafelinkSeg:
          response.data.condicionesGenerales.caminos_cuota,
        telefonosCelularesSafelinkSeg:
          response.data.condicionesGenerales.telefonos_celulares,
        sellosCandadosSafelinkSeg:
          response.data.condicionesGenerales.sellos_candados,
        revisionExhaustivaSafelinkSeg:
          response.data.condicionesGenerales.revision_exhaustiva,
        dimensionesCapacidadSafelinkSeg:
          response.data.condicionesGenerales.dimensiones_capacidad,
        estadiaSafelinkSeg: response.data.condicionesGenerales.estadia,
        sistemasMonitoreoSafelinkSeg:
          response.data.condicionesGenerales.sistemas_monitoreo,
        monitoreoGpsSafelinkSeg:
          response.data.condicionesGenerales.monitoreo_gps,
        textoDefaultSafelinkSeg: response.data.textoDefault,
      };
    } catch (error) {
      this.throwErrorService.throwErrorService(
        'Obtenemos las condiciones de las polizas',
        error,
        HttpStatus.UNAUTHORIZED,
      );
    }
  }

  getFechaHoraHoy(): string {
    const now = new Date();

    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Mexico_City',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(now);

    const get = (type: string) =>
      parts.find((part) => part.type === type)?.value ?? '';

    return `${get('year')}-${get('month')}-${get('day')} ${get('hour')}:${get('minute')}:${get('second')}`;
  }

  getFechaHoy() {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Mexico_City',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  }

  getHora() {
    return new Date().toLocaleTimeString('es-MX', {
      timeZone: 'America/Mexico_City',
      hour12: false,
    });
  }
}
