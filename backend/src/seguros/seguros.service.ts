import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateSegurosDto } from './dto/create-seguros.dto';
import { UpdateSegurosDto } from './dto/update-seguros.dto';
import { InjectRepository } from '@nestjs/typeorm';
import axios from 'axios';
import { Not, Repository } from 'typeorm';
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
import { isComodityMonitoreoEspecializado, isMontoMonitoreoEspecializado } from './utils/monitoreo-especializado';

@Injectable()
export class SegurosService {

  //TIPOS DE SOLICITUD DE CARGA: 17980 ESTANDAR, 18013 DEDUCIBLE 0
  static readonly TIPOS_CARGA = [17980, 18013];

  constructor(
    @InjectRepository(Seguros) private segurosRepository: Repository<Seguros>,
    @InjectRepository(Asegurados) private aseguradoMerRepository: Repository<Asegurados>,
    @InjectRepository(Usuarios) private usuarioRepository: Repository<Usuarios>,
    @InjectRepository(Clientes) private clienteRepository: Repository<Clientes>,
    @InjectRepository(Beneficiarios) private beneficiarioRepository: Repository<Beneficiarios>,
    @InjectRepository(ComisionistaCliente) private comisionistaClienteRepository: Repository<ComisionistaCliente>,
    @InjectRepository(DistribuidorCliente) private distribuidorClienteRepository: Repository<DistribuidorCliente>,
    @InjectRepository(Empresa) private empresaRepository: Repository<Empresa>,
    @InjectRepository(Cotizaciones) private cotizacionesRepository: Repository<Cotizaciones>,
    private readonly sendSolicitudMailService: SendSolicitudMailService,
    readonly bitacoraService: BitacoraService,
    private readonly getTokenSafeLinkService: GetTokenSafeLinkService,
    private readonly throwErrorService: ThrowErrorService,
  ) { }

  async createCarga(seguro: CreateSegurosDto, idUsuarioReq: number) {
    let seguroSave: any;
    let tipoCambioMxnVar: number | null = null

    //OBTENEMOS LA FECHA DE HOY EN FORMATO AAAA/MM/DD
    const today = this.getFechaHoy()

    //OBTENEMOS LA HORA EN FORMATO HH:MM:SS
    const hora = this.getHora()

    //OBTENEMOS EL TOTAL DE MILISEGUNDOS
    const [hoursIni, minutesIni] = hora.split(':').map(Number);
    const totalMilliseconds = (hoursIni * 3600000) + (minutesIni * 60000);

    //ASIGNAMOS EL USUARIO QUE CAPTURO LA SOLICITUD
    seguro.idUsuarioSeg = idUsuarioReq;

    //OBTENEMOS LOS DATOS DEL USUARIO
    const usuarioFound = await this.usuarioRepository.findOneBy({ idUsuario: idUsuarioReq });

    if (!usuarioFound) {
      throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
    }

    //OBTENEMOS EL TOKEN DE SAFELINK
    const tokenSafelink = await this.getTokenSafeLinkService.getTokenSafeLink(usuarioFound);

    let getTipoCambioSafeLink:any
    try {

      getTipoCambioSafeLink = await axios.get(`${process.env.URL_API_SAFELINK}/getTipoCambio/date/${today}`, { headers: { 'Content-Type': 'application/json', 'x-api-key': `${process.env.API_KEY_SAFELINK}`, 'Authorization': `Bearer ${tokenSafelink}` } });
  
    } catch (error) {

      this.throwErrorService.throwErrorService(
        'Obtenemos el tipo de cambio de safelink',
        error,
        HttpStatus.UNAUTHORIZED
      );

    }

    tipoCambioMxnVar = Number(getTipoCambioSafeLink.data.data.tipo_cambio);

    //OBTENEMOS EL ASEGURADO
    const aseguradoFound = await this.aseguradoMerRepository.findOneBy({ isDefaultA: true });

    if (!aseguradoFound) {
      throw new HttpException('Asegurado no encontrado', HttpStatus.NOT_FOUND);
    }

    seguro.idProveedorSeg=aseguradoFound.idAsegurado;

    //VAMOS A VER QUE TIPO DE SEGURO SE LE VA A ASIGNAR DEPENDIENDO DE LOS DATOS CAPTURADOS
    //OBTENEMOS LOS DATOS DEL CLIENTE
    const clienteFound = await this.clienteRepository.findOneBy({ idCliente: seguro.idClienteSeg });

    if (!clienteFound) {
      throw new HttpException('Cliente no encontrado', HttpStatus.NOT_FOUND);
    }

    //OBTENEMOS LOS DATOS DE LA EMPRESA
    const empresaFound = await this.empresaRepository.findOneBy({ idEmpresa: 1 });

    if (!empresaFound) {
      throw new HttpException('Empresa no encontrada', HttpStatus.NOT_FOUND);
    }

    //ASIGNAMOS EL IVA CON EL QUE SE VA A TRABAJAR
    seguro.ivaAsignadoSeg = Number(empresaFound.cuotaIvaE)

    //OBTENEMOS LOS DATOS DEL BENEFICIARIO
    const beneficiarioFound = await this.beneficiarioRepository.findOneBy({ idBeneficiario: seguro.idBeneficiarioSeg });

    if (!beneficiarioFound) {
      throw new HttpException('Beneficiario no encontrado', HttpStatus.NOT_FOUND);
    }

    let responseSafeLinkCarga: any, responseSafeLinkContenedorUno: any, responseSafeLinkContenedorDos: any, sumaAseguradaContenedorUno: number, sumaAseguradaContenedorDos: number

    //VERIFICAMOS QUE CUOTA TIENE POR DEFAULT EL CLIENTE
    seguro.cuotaAsignadaClienteSeg = Number(clienteFound.cuotaAsignadaC);

    //SI ES DIFERENTE DE PESO MXN SE OBTIENE EL TIPO DE CAMBIO
    let costoMercanciaMxnVar: number
    if (Number(seguro.idMonedaSeg) != 1) {
      costoMercanciaMxnVar = tipoCambioMxnVar * Number(seguro.costoMercanciaSeg)
    } else {
      costoMercanciaMxnVar = Number(seguro.costoMercanciaSeg)
    }

    seguro.costoMercanciaSeg = costoMercanciaMxnVar
    seguro.costoMercanciaMxnSeg = costoMercanciaMxnVar

    //OBTENEMOS EL ATRIBUTO MARINE DE SAFELINK DE CARGA
    const {idAtributoMarineCarga,idOficinaProducto} = await this.getPolizaAutomaticaSafelinkCarga(seguro, tokenSafelink, beneficiarioFound.idBeneficiarioSafeLink, costoMercanciaMxnVar);

    //OBTENEMOS LAS CONDICIONES DE LA POLIZA
    const {condicionObligatoriaSafelinkSeg, transporteBuqueSafelinkSeg, rutasProgramadasSafelinkSeg, caminosCuotaSafelinkSeg,telefonosCelularesSafelinkSeg, sellosCandadosSafelinkSeg, revisionExhaustivaSafelinkSeg, dimensionesCapacidadSafelinkSeg, estadiaSafelinkSeg, sistemasMonitoreoSafelinkSeg, monitoreoGpsSafelinkSeg, textoDefaultSafelinkSeg} = await this.getCondicionesPolizaSafelink(idAtributoMarineCarga,seguro.idEstadoOrigenCoberturaSeg,seguro.idEstadoDestinoCoberturaSeg,seguro.idComoditySeg,tokenSafelink,seguro.idTipoSolicitudSeg);

    //SI ESTA DENTRO DEL TIEMPO NO LABORAL DE SAC
    if (totalMilliseconds >= 0 && totalMilliseconds <= 28800000 && usuarioFound.idPerfilU == 3) {

      const addSeguroSafeLinkCarga = {
        idEstadoOrigen: seguro.idEstadoOrigenCoberturaSeg,
        idEstadoDestino: seguro.idEstadoDestinoCoberturaSeg,
        idRazonSocial: process.env.ID_RAZON_SOCIAL_SAFELINK,
        idBeneficiario: beneficiarioFound.idBeneficiarioSafeLink,
        idTipoCambioFuturo: getTipoCambioSafeLink.data.data.id,
        idModalidad: seguro.idTransporteSeg,
        idAtributoMarine: idAtributoMarineCarga,
        idMoneda: 1,
        idTipoBienes: seguro.isMalEstadoMercanciaSeg,//1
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
        ventaClienteFinal: null
      }

      try {

        //MANDAMOS DATOS PARA AGREGAR LA SOLICITUD DE CARGA
        responseSafeLinkCarga = await axios.post(`${process.env.URL_API_SAFELINK}/genDraft`, addSeguroSafeLinkCarga, { headers: { 'Content-Type': 'application/json', 'x-api-key': `${process.env.API_KEY_PRUEBAS_SAFELINK}`, 'Authorization': `Bearer ${tokenSafelink}` } });
    
      } catch (error) {

        this.throwErrorService.throwErrorService(
          'Obtenemos datos de safelink',
          error,
          HttpStatus.UNAUTHORIZED
        );

      }

      //SI SE ASEGURA EL CONTENEDOR
      if (seguro.isContenedorAseguradoSeg) {

        sumaAseguradaContenedorUno = Number(seguro.sumaAseguradaContenedorUnoSeg) * Number(tipoCambioMxnVar)

        //OBTENEMOS EL ATRIBUTO MARINE DE SAFELINK DE CONTENEDOR UNO
        const idAtributoMarineContenedorUno: number = await this.getAtributoMarineSafelinkContenedor(Number(seguro.idTipoContenedorUnoSeg), sumaAseguradaContenedorUno, seguro, tokenSafelink, beneficiarioFound.idBeneficiarioSafeLink)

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
          idEstadoDestinoRedondo: Boolean(seguro.isRedondoSeg) ? seguro.idEstadoDestinoRedondoSeg : null,
          ciudadDestinoRedondo: Boolean(seguro.isRedondoSeg) ? seguro.municipioDestinoRedondoSeg : null,
          datosAdicionales: seguro.observacionSeg,
          ruta: seguro.rutaViajeSeg,
          referencias: seguro.numGuiaSeg,
          ventaClienteFinal: null,
        }

        try {

          //MANDAMOS DATOS PARA AGREGAR LA SOLICITUD CONTENEDOR UNO
          responseSafeLinkContenedorUno = await axios.post(`${process.env.URL_API_SAFELINK}/genDraft`, addSeguroSafeLinkContenedorUno, { headers: { 'Content-Type': 'application/json', 'x-api-key': `${process.env.API_KEY_PRUEBAS_SAFELINK}`, 'Authorization': `Bearer ${tokenSafelink}` } });
      
        } catch (error) {

          this.throwErrorService.throwErrorService(
            'Obtenemos datos de safelink',
            error,
            HttpStatus.UNAUTHORIZED
          );

        }

        //SI HAY DOS REMOLQUES
        if (seguro.isRemolqueFullSeg) {

          sumaAseguradaContenedorDos = Number(seguro.sumaAseguradaContenedorDosSeg) * Number(tipoCambioMxnVar)

          //OBTENEMOS EL ATRIBUTO MARINE DE SAFELINK DE CONTENEDOR DOS
          const idAtributoMarineContenedorDos: number = await this.getAtributoMarineSafelinkContenedor(Number(seguro.idTipoContenedorDosSeg), sumaAseguradaContenedorDos, seguro, tokenSafelink, beneficiarioFound.idBeneficiarioSafeLink)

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
            idTamanioContenedor: seguro.idTamanoContenedorUnoSeg,
            numContenedor: seguro.numContenedorDosSeg,
            idPuertoAeropuertoOrigen: seguro.idPuertoCargaSeg,
            idPuertoAeropuertoDestino: seguro.idPuertoDescargaSeg,
            idBuque: seguro.idBuqueSeg,
            numViaje: seguro.numViajeBuqueSeg,
            idEstadoDestinoRedondo: Boolean(seguro.isRedondoSeg) ? seguro.idEstadoDestinoRedondoSeg : null,
            ciudadDestinoRedondo: Boolean(seguro.isRedondoSeg) ? seguro.municipioDestinoRedondoSeg : null,
            datosAdicionales: seguro.observacionSeg,
            ruta: seguro.rutaViajeSeg,
            referencias: seguro.numGuiaSeg,
            ventaClienteFinal: null,
          }

          try {

            //MANDAMOS DATOS PARA AGREGAR LA SOLICITUD CONTENEDOR DOS
            responseSafeLinkContenedorDos = await axios.post(`${process.env.URL_API_SAFELINK}/genDraft`, addSeguroSafeLinkContenedorDos, { headers: { 'Content-Type': 'application/json', 'x-api-key': `${process.env.API_KEY_PRUEBAS_SAFELINK}`, 'Authorization': `Bearer ${tokenSafelink}` } });
        
          } catch (error) {

            this.throwErrorService.throwErrorService(
              'Obtenemos datos de safelink',
              error,
              HttpStatus.UNAUTHORIZED
            );

          }

        }

      }

    }

    //VERIFICAMOS SI LA SOLICITUD NECESITA MONITOREO ESPECIALIZADO
    const isMonitoreoEspecializadoSeg = await this.calcularMonitoreoEspecializado(seguro.idComoditySeg, seguro.idTransportistaSeg, costoMercanciaMxnVar, tipoCambioMxnVar);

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
      idPaisDestinoRedondoSeg: Boolean(seguro.isRedondoSeg) ? seguro.idPaisDestinoRedondoSeg : null,
      idEstadoDestinoRedondoSeg: Boolean(seguro.isRedondoSeg) ? seguro.idEstadoDestinoRedondoSeg : null,
      municipioDestinoRedondoSeg: Boolean(seguro.isRedondoSeg) ? seguro.municipioDestinoRedondoSeg : null,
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
      idCarreteraSeg:seguro.idCarreteraSeg,

      isMonitoreoEspecializadoSeg: isMonitoreoEspecializadoSeg,

      //SAFELINK
      tipoCambioMxnSeg: tipoCambioMxnVar,
      idSeguroSafelinkSeg: responseSafeLinkCarga?.data.data.id || null,
      numOperacionSafelinkSeg: responseSafeLinkCarga?.data.data.no_operacion || null,
      numSeguridadSafelinkSeg: responseSafeLinkCarga?.data.data.no_seguridad || null,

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

      subtotalProveedorSeg: responseSafeLinkCarga?.data.data.totalOperacion.subTotal || null,
      ivaTotalProveedorSeg: responseSafeLinkCarga?.data.data.totalOperacion.montoIva || null,
      totalProveedorSeg: responseSafeLinkCarga?.data.data.totalOperacion.importe || null,
    }

    //SI SE ASEGURA EL CONTENEDOR
    if (seguro.isContenedorAseguradoSeg) {

      const sumaAseguradaContenedorUnoAtributoMarine = seguro.sumaAseguradaContenedorUnoSeg*tipoCambioMxnVar;

      //OBTENEMOS EL ATRIBUTO MARINE DEL CONTENEDOR DE SAFELINK
      const idAtributoMarineContenedor = await this.getAtributoMarineSafelinkContenedor(seguro.idTipoContenedorUnoSeg, sumaAseguradaContenedorUnoAtributoMarine, seguro, tokenSafelink, beneficiarioFound.idBeneficiarioSafeLink);

      //OBTENEMOS LAS CONDICIONES DE LA POLIZA
      const {condicionObligatoriaSafelinkSeg, transporteBuqueSafelinkSeg, rutasProgramadasSafelinkSeg, caminosCuotaSafelinkSeg,telefonosCelularesSafelinkSeg, sellosCandadosSafelinkSeg, revisionExhaustivaSafelinkSeg, dimensionesCapacidadSafelinkSeg, estadiaSafelinkSeg, sistemasMonitoreoSafelinkSeg, monitoreoGpsSafelinkSeg, textoDefaultSafelinkSeg} = await this.getCondicionesPolizaSafelink(idAtributoMarineContenedor,seguro.idEstadoOrigenCoberturaSeg,seguro.idEstadoDestinoCoberturaSeg,seguro.idComoditySeg,tokenSafelink,18018);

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
        rutaViajeSeg:seguro.rutaViajeSeg,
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
        idSeguroSafelinkSeg: responseSafeLinkContenedorUno?.data.data.id || null,
        numOperacionSafelinkSeg: responseSafeLinkContenedorUno?.data.data.no_operacion || null,
        numSeguridadSafelinkSeg: responseSafeLinkContenedorUno?.data.data.no_seguridad || null,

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

        subtotalProveedorSeg: responseSafeLinkContenedorUno?.data.data.totalOperacion.subTotal || null,
        ivaTotalProveedorSeg: responseSafeLinkContenedorUno?.data.data.totalOperacion.montoIva || null,
        totalProveedorSeg: responseSafeLinkContenedorUno?.data.data.totalOperacion.importe || null,
      };

      //OBTENEMOS LOS DATOS RESTANTES DEL CONTENEDOR
      const seguroContenedorUno = await this.procesoContenedor(addSeguroContenedorUno, empresaFound)

      //GUARDAMOS LA SOLICITUD DE SEGURO
      const seguroSaveContenedorUno = await this.createSeguro(seguroContenedorUno, idUsuarioReq)

      if (!seguroSaveContenedorUno) {
        throw new HttpException('Error al registrar el seguro', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
      }

      //SI HAY DOS REMOLQUES
      if (seguro.isRemolqueFullSeg) {

        const sumaAseguradaContenedorDosAtributoMarine = seguro.sumaAseguradaContenedorUnoSeg*tipoCambioMxnVar;

        //OBTENEMOS EL ATRIBUTO MARINE DEL CONTENEDOR DE SAFELINK
        const idAtributoMarineContenedor = await this.getAtributoMarineSafelinkContenedor(seguro.idTipoContenedorUnoSeg, sumaAseguradaContenedorDosAtributoMarine, seguro, tokenSafelink, beneficiarioFound.idBeneficiarioSafeLink);

        //OBTENEMOS LAS CONDICIONES DE LA POLIZA
        const {condicionObligatoriaSafelinkSeg, transporteBuqueSafelinkSeg, rutasProgramadasSafelinkSeg, caminosCuotaSafelinkSeg,telefonosCelularesSafelinkSeg, sellosCandadosSafelinkSeg, revisionExhaustivaSafelinkSeg, dimensionesCapacidadSafelinkSeg, estadiaSafelinkSeg, sistemasMonitoreoSafelinkSeg, monitoreoGpsSafelinkSeg, textoDefaultSafelinkSeg} = await this.getCondicionesPolizaSafelink(idAtributoMarineContenedor,seguro.idEstadoOrigenCoberturaSeg,seguro.idEstadoDestinoCoberturaSeg,seguro.idComoditySeg,tokenSafelink,18018);

        const addSeguroContenedorDos = {
          idProveedorSeg: seguro.idProveedorSeg,
          idClienteBaseSeg: seguro.idClienteBaseSeg,
          idBeneficiarioSeg: seguro.idBeneficiarioSeg,
          nomBeneficiarioDosSeg: seguro.nomBeneficiarioDosSeg,
          numGuiaSeg: seguro.numGuiaSeg,
          idTipoContenedorUnoSeg: seguro.idTipoContenedorUnoSeg,
          numContenedorUnoSeg: seguro.numContenedorUnoSeg,
          idTamanoContenedorUnoSeg: seguro.idTamanoContenedorUnoSeg,
          idSumaAseguradaContenedorUnoSeg: seguro.idSumaAseguradaContenedorUnoSeg,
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
          rutaViajeSeg:seguro.rutaViajeSeg,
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
          idSeguroSafelinkSeg: responseSafeLinkContenedorDos?.data.data.id || null,
          numOperacionSafelinkSeg: responseSafeLinkContenedorDos?.data.data.no_operacion || null,
          numSeguridadSafelinkSeg: responseSafeLinkContenedorDos?.data.data.no_seguridad || null,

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

          subtotalProveedorSeg: responseSafeLinkContenedorDos?.data.data.totalOperacion.subTotal || null,
          ivaTotalProveedorSeg: responseSafeLinkContenedorDos?.data.data.totalOperacion.montoIva || null,
          totalProveedorSeg: responseSafeLinkContenedorDos?.data.data.totalOperacion.importe || null,

        };

        //OBTENEMOS LOS DATOS RESTANTES DEL CONTENEDOR
        const seguroContenedorDos = await this.procesoContenedor(addSeguroContenedorDos, empresaFound)

        //GUARDAMOS LA SOLICITUD DE SEGURO
        const seguroSaveContenedorDos = await this.createSeguro(seguroContenedorDos, idUsuarioReq)

        if (!seguroSaveContenedorDos) {
          throw new HttpException('Error al registrar el seguro', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
        }
      }
    }

    //GUARDAMOS LA SOLICITUD DE SEGURO
    const idSeguro = await this.createSeguro(seguroSave, idUsuarioReq)

    const seguroSendMail = await this.findOne(idSeguro)

    return seguroSendMail;
  }

  async createContenedor(seguros: CreateSegurosDto[], idUsuarioReq: number) {
    let seguroSave: any;
    let tipoCambioMxnVar: number | null = null

    //OBTENEMOS LA FECHA DE HOY EN FORMATO AAAA/MM/DD
    const today = this.getFechaHoy()

    //OBTENEMOS LA HORA EN FORMATO HH:MM:SS
    const hora = this.getHora()

    //OBTENEMOS EL TOTAL DE MILISEGUNDOS
    const [hoursIni, minutesIni] = hora.split(':').map(Number);
    const totalMilliseconds = (hoursIni * 3600000) + (minutesIni * 60000);

    for (const seguro of seguros){

      //ASIGNAMOS EL USUARIO QUE CAPTURO LA SOLICITUD
      seguro.idUsuarioSeg = idUsuarioReq;

      //OBTENEMOS LOS DATOS DEL USUARIO
      const usuarioFound = await this.usuarioRepository.findOneBy({ idUsuario: idUsuarioReq });

      if (!usuarioFound) {
        throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
      }

      //OBTENEMOS EL TOKEN DE SAFELINK
      const tokenSafelink = await this.getTokenSafeLinkService.getTokenSafeLink(usuarioFound);

      let getTipoCambioSafeLink:any
      try {

        getTipoCambioSafeLink = await axios.get(`${process.env.URL_API_SAFELINK}/getTipoCambio/date/${today}`, { headers: { 'Content-Type': 'application/json', 'x-api-key': `${process.env.API_KEY_SAFELINK}`, 'Authorization': `Bearer ${tokenSafelink}` } });
    
      } catch (error) {

        this.throwErrorService.throwErrorService(
          'Obtenemos el tipo de cambio de safelink',
          error,
          HttpStatus.UNAUTHORIZED
        );

      }

      tipoCambioMxnVar = Number(getTipoCambioSafeLink.data.data.tipo_cambio);

      //OBTENEMOS EL ASEGURADO
      const aseguradoFound = await this.aseguradoMerRepository.findOneBy({ isDefaultA: true });

      if (!aseguradoFound) {
        throw new HttpException('Asegurado no encontrado', HttpStatus.NOT_FOUND);
      }

      seguro.idProveedorSeg=aseguradoFound.idAsegurado;

      //VAMOS A VER QUE TIPO DE SEGURO SE LE VA A ASIGNAR DEPENDIENDO DE LOS DATOS CAPTURADOS
      //OBTENEMOS LOS DATOS DEL CLIENTE
      const clienteFound = await this.clienteRepository.findOneBy({ idCliente: seguro.idClienteSeg });

      if (!clienteFound) {
        throw new HttpException('Cliente no encontrado', HttpStatus.NOT_FOUND);
      }

      //OBTENEMOS LOS DATOS DE LA EMPRESA
      const empresaFound = await this.empresaRepository.findOneBy({ idEmpresa: 1 });

      if (!empresaFound) {
        throw new HttpException('Empresa no encontrada', HttpStatus.NOT_FOUND);
      }

      //ASIGNAMOS EL IVA CON EL QUE SE VA A TRABAJAR
      seguro.ivaAsignadoSeg = Number(empresaFound.cuotaIvaE)

      //OBTENEMOS LOS DATOS DEL BENEFICIARIO
      const beneficiarioFound = await this.beneficiarioRepository.findOneBy({ idBeneficiario: seguro.idBeneficiarioSeg });

      if (!beneficiarioFound) {
        throw new HttpException('Beneficiario no encontrado', HttpStatus.NOT_FOUND);
      }

      let responseSafeLinkContenedor: any, sumaAseguradaContenedor: number

      //OBTENEMOS LA SUMA ASEGURADA EM MXN
      sumaAseguradaContenedor = seguro.sumaAseguradaContenedorUnoSeg * tipoCambioMxnVar

      //OBTENEMOS EL ATRIBUTO MARINE DEL CONTENEDOR DE SAFELINK
      const idAtributoMarineContenedor = await this.getAtributoMarineSafelinkContenedor(seguro.idTipoContenedorUnoSeg, sumaAseguradaContenedor, seguro, tokenSafelink, beneficiarioFound.idBeneficiarioSafeLink)

      //OBTENEMOS LAS CONDICIONES DE LA POLIZA
      const {condicionObligatoriaSafelinkSeg, transporteBuqueSafelinkSeg, rutasProgramadasSafelinkSeg, caminosCuotaSafelinkSeg,telefonosCelularesSafelinkSeg, sellosCandadosSafelinkSeg, revisionExhaustivaSafelinkSeg, dimensionesCapacidadSafelinkSeg, estadiaSafelinkSeg, sistemasMonitoreoSafelinkSeg, monitoreoGpsSafelinkSeg, textoDefaultSafelinkSeg} = await this.getCondicionesPolizaSafelink(idAtributoMarineContenedor,seguro.idEstadoOrigenCoberturaSeg,seguro.idEstadoDestinoCoberturaSeg,seguro.idComoditySeg,tokenSafelink,seguro.idTipoSolicitudSeg);

      //SI ESTA DENTRO DEL TIEMPO NO LABORAL DE SAC
      if (totalMilliseconds >= 0 && totalMilliseconds <= 28800000 && usuarioFound.idPerfilU == 3) {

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
          idEstadoDestinoRedondo: Boolean(seguro.isRedondoSeg) ? seguro.idEstadoDestinoRedondoSeg : null,
          ciudadDestinoRedondo: Boolean(seguro.isRedondoSeg) ? seguro.municipioDestinoRedondoSeg : null,
          datosAdicionales: seguro.observacionSeg,
          ruta: seguro.rutaViajeSeg,
          referencias: seguro.numGuiaSeg,
          ventaClienteFinal: null,
        }

        try {

          //MANDAMOS DATOS PARA AGREGAR LA SOLICITUD
          responseSafeLinkContenedor = await axios.post(`${process.env.URL_API_SAFELINK}/genDraft`, addSeguroSafeLink, { headers: { 'Content-Type': 'application/json', 'x-api-key': `${process.env.API_KEY_PRUEBAS_SAFELINK}`, 'Authorization': `Bearer ${tokenSafelink}` } });
      
        } catch (error) {

          this.throwErrorService.throwErrorService(
            'Obtenemos datos de safelink',
            error,
            HttpStatus.UNAUTHORIZED
          );

        }

      }

      //OBTENEMOS LOS DATOS RESTANTES DEL CONTENEDOR
      const seguroContenedor: CreateSegurosDto = await this.procesoContenedor(seguro, empresaFound)

      seguroSave = {
        idProveedorSeg: seguroContenedor.idProveedorSeg,
        idClienteBaseSeg: seguroContenedor.idClienteBaseSeg,
        idBeneficiarioSeg: seguroContenedor.idBeneficiarioSeg,
        nomBeneficiarioDosSeg: seguroContenedor.nomBeneficiarioDosSeg,
        numGuiaSeg: seguroContenedor.numGuiaSeg,
        idTipoContenedorUnoSeg: seguroContenedor.idTipoContenedorUnoSeg,
        numContenedorUnoSeg: seguroContenedor.numContenedorUnoSeg,
        idTamanoContenedorUnoSeg: seguroContenedor.idTamanoContenedorUnoSeg,
        idSumaAseguradaContenedorUnoSeg: seguroContenedor.idSumaAseguradaContenedorUnoSeg,
        sumaAseguradaContenedorUnoSeg: seguroContenedor.sumaAseguradaContenedorUnoSeg,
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
        idEstadoDestinoCoberturaSeg: seguroContenedor.idEstadoDestinoCoberturaSeg,
        municipioOrigenCoberturaSeg: seguroContenedor.municipioOrigenCoberturaSeg,
        municipioDestinoCoberturaSeg: seguroContenedor.municipioDestinoCoberturaSeg,
        isRedondoSeg: Boolean(seguroContenedor.isRedondoSeg),
        idPaisDestinoRedondoSeg: seguroContenedor.idPaisDestinoRedondoSeg,
        idEstadoDestinoRedondoSeg: seguroContenedor.idEstadoDestinoRedondoSeg,
        municipioDestinoRedondoSeg: seguroContenedor.municipioDestinoRedondoSeg,
        rutaViajeSeg:seguroContenedor.rutaViajeSeg,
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
        numOperacionSafelinkSeg: responseSafeLinkContenedor?.data.data.no_operacion || null,
        numSeguridadSafelinkSeg: responseSafeLinkContenedor?.data.data.no_seguridad || null,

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

        subtotalProveedorSeg: responseSafeLinkContenedor?.data.data.totalOperacion.subTotal || null,
        ivaTotalProveedorSeg: responseSafeLinkContenedor?.data.data.totalOperacion.montoIva || null,
        totalProveedorSeg: responseSafeLinkContenedor?.data.data.totalOperacion.importe || null,

      };

      //GUARDAMOS LA SOLICITUD DE SEGURO
      const idSeguro = await this.createSeguro(seguroSave, idUsuarioReq)

      const seguroSendMail = await this.findOne(idSeguro);
      
      await this.sendSolicitudMailService.sendSolicitudMail(seguroSendMail);

    }

    return 'ok';
  }

  async findAll() {
    return this.segurosRepository.query(`SELECT idSeguro,idProveedorSeg,nomAsegurado,idTipoSolicitudSeg,idClienteBaseSeg,nomClienteBase,idBeneficiarioSeg,nomBeneficiario,rfcB,codigoPostalB,e4.nomEstado AS estadoB,municipioB,coloniaB,calleB,numExteriorB,numInteriorB,nomBeneficiarioDosSeg,numGuiaSeg,fechaCoberturaSeg,horaCoberturaSeg,fechaLlegadaSeg,idTransportistaSeg,nomTransportista,isMonitoreoEspecializadoT,idLineaTransporteSeg,nomLineaTransporte,idVehiculoSeg,nomVehiculo,placasSeg,marcaSeg,serieSeg,colorSeg,modeloSeg,motorSeg,nomChoferSeg,idTransporteSeg,nomTransporte,idBuqueSeg,nomBuque,numViajeBuqueSeg,idEmbarqueSeg,nomEmbarque,isGpsSeg,isMalEstadoMercanciaSeg,isContinuidadTransitoSeg,idCarreteraSeg,nomCarretera,idTrasladoSeg,nomTraslado,idPaisOrigenSeg,p1.nomPais AS nomPaisOrigen,idPaisOrigenCoberturaSeg,p2.nomPais AS nomPaisOrigenCobertura,idPaisDestinoCoberturaSeg,p3.nomPais AS nomPaisDestinoCobertura,idEstadoOrigenCoberturaSeg,e1.nomEstado AS nomEstadoOrigenCobertura,idEstadoDestinoCoberturaSeg,e2.nomEstado AS nomEstadoDestinoCobertura,municipioOrigenCoberturaSeg,municipioDestinoCoberturaSeg,isRedondoSeg,idPaisDestinoRedondoSeg,p4.nomPais AS nomPaisDestinoRedondo,idEstadoDestinoRedondoSeg,e3.nomEstado AS nomEstadoDestinoRedondo,municipioDestinoRedondoSeg,rutaViajeSeg,idUbicacionBienesSeg,nomUbicacionBien,idPuertoCargaSeg,pa1.nomPuertoAeropuerto AS nomPuertoCarga,idPuertoDescargaSeg,pa2.nomPuertoAeropuerto AS nomPuertoDescarga,mercanciaSeg,idComoditySeg,nomComodity,isCargaSobredimensionadaSeg,idEmpaqueSeg,nomEmpaque,idMonedaSeg,nomMoneda,costoMercanciaSeg,tipoCambioMxnSeg,costoMercanciaMxnSeg,incrementalSeg,isContenedorAseguradoSeg,isRemolqueFullSeg,idTipoContenedorUnoSeg,numContenedorUnoSeg,idTamanoContenedorUnoSeg,c1.nomContenedor AS nomTamanoContenedorUno,idSumaAseguradaContenedorUnoSeg,sumaAseguradaContenedorUnoSeg,idTipoContenedorDosSeg,numContenedorDosSeg,idTamanoContenedorDosSeg,c2.nomContenedor AS nomTamanoContenedorDos,idSumaAseguradaContenedorDosSeg,sumaAseguradaContenedorDosSeg,observacionSeg,idClienteSeg,nomCliente,rfcC,correoC,nomFormaPago,idDomicilioClienteSeg,codigoPostalDC,e5.nomEstado AS estadoDC,municipioDC,coloniaDC,calleDC,numExteriorDC,numInteriorDC,subtotalProveedorSeg,ivaTotalProveedorSeg,totalProveedorSeg,cuotaAsignadaClienteSeg,isCuotaMinimaSeg,ivaAsignadoSeg,subtotalClienteSeg,ivaTotalClienteSeg,totalClienteSeg,idSeguroSafelinkSeg,numOperacionSafelinkSeg,numSeguridadSafelinkSeg,condicionObligatoriaSafelinkSeg,transporteBuqueSafelinkSeg,rutasProgramadasSafelinkSeg,caminosCuotaSafelinkSeg,telefonosCelularesSafelinkSeg,sellosCandadosSafelinkSeg,revisionExhaustivaSafelinkSeg,dimensionesCapacidadSafelinkSeg,estadiaSafelinkSeg,sistemasMonitoreoSafelinkSeg,monitoreoGpsSafelinkSeg,textoDefaultSafelinkSeg,fechaCertificadoSeg,idCotizacionSeg,idFacturaSeg,serieLocalF,folioLocalF,idUsuarioSeg,nomUsuario,fechaAltaSeg,idEstatusSeg,isFijoSeg,isMonitoreoSatelitalSeg,costoMonitoreoSatelitalSeg,isMonitoreoEspecializadoSeg FROM seguros
    LEFT JOIN asegurados ON seguros.idProveedorSeg=asegurados.idAsegurado LEFT JOIN cliente_base ON seguros.idClienteBaseSeg=cliente_base.idClienteBase LEFT JOIN beneficiarios ON seguros.idBeneficiarioSeg=beneficiarios.idBeneficiario LEFT JOIN estados e4 ON beneficiarios.idEstadoB=e4.idEstado LEFT JOIN transportistas ON seguros.idTransportistaSeg=transportistas.idTransportista LEFT JOIN linea_transporte ON seguros.idLineaTransporteSeg=linea_transporte.idLineaTransporte LEFT JOIN vehiculos ON seguros.idVehiculoSeg=vehiculos.idVehiculo LEFT JOIN transportes ON seguros.idTransporteSeg=transportes.idTransporte LEFT JOIN buques ON seguros.idBuqueSeg=buques.idBuque LEFT JOIN embarques ON seguros.idEmbarqueSeg=embarques.idEmbarque LEFT JOIN carreteras ON seguros.idCarreteraSeg=carreteras.idCarretera LEFT JOIN traslados ON seguros.idTrasladoSeg=traslados.idTraslado LEFT JOIN paises p1 ON seguros.idPaisOrigenSeg=p1.idPais LEFT JOIN paises p2 ON seguros.idPaisOrigenCoberturaSeg=p2.idPais LEFT JOIN paises p3 ON seguros.idPaisDestinoCoberturaSeg=p3.idPais LEFT JOIN estados e1 ON seguros.idEstadoOrigenCoberturaSeg=e1.idEstado LEFT JOIN estados e2 ON seguros.idEstadoDestinoCoberturaSeg=e2.idEstado LEFT JOIN paises p4 ON seguros.idPaisDestinoRedondoSeg=p4.idPais LEFT JOIN estados e3 ON seguros.idEstadoDestinoRedondoSeg=e3.idEstado LEFT JOIN ubicaciones_bienes ON seguros.idUbicacionBienesSeg=ubicaciones_bienes.idUbicacionBien LEFT JOIN puerto_aeropuerto pa1 ON seguros.idPuertoCargaSeg=pa1.idPuertoAeropuerto LEFT JOIN puerto_aeropuerto pa2 ON seguros.idPuertoDescargaSeg=pa2.idPuertoAeropuerto LEFT JOIN comodities ON seguros.idComoditySeg=comodities.idComodity LEFT JOIN empaques ON seguros.idEmpaqueSeg=empaques.idEmpaque LEFT JOIN monedas ON seguros.idMonedaSeg=monedas.idMoneda LEFT JOIN contenedores c1 ON seguros.idTamanoContenedorUnoSeg=c1.idContenedor LEFT JOIN contenedores c2 ON seguros.idTamanoContenedorDosSeg=c2.idContenedor LEFT JOIN clientes ON seguros.idClienteSeg=clientes.idCliente LEFT JOIN forma_pago ON clientes.idFormaPagoC=forma_pago.idFormaPago LEFT JOIN domicilio_cliente ON seguros.idDomicilioClienteSeg=domicilio_cliente.idDomicilioCliente LEFT JOIN estados e5 ON domicilio_cliente.idEstadoDC=e5.idEstado LEFT JOIN facturas ON seguros.idFacturaSeg=facturas.idFactura LEFT JOIN usuarios ON seguros.idUsuarioSeg=usuarios.idUsuario ORDER BY isFijoSeg DESC, idSeguro DESC`);

  }

  findAllMisSeguros(idUsuario: number) {
    return this.segurosRepository.query(`SELECT idSeguro,idProveedorSeg,nomAsegurado,idTipoSolicitudSeg,idClienteBaseSeg,nomClienteBase,idBeneficiarioSeg,nomBeneficiario,rfcB,codigoPostalB,e4.nomEstado AS estadoB,municipioB,coloniaB,calleB,numExteriorB,numInteriorB,nomBeneficiarioDosSeg,numGuiaSeg,fechaCoberturaSeg,horaCoberturaSeg,fechaLlegadaSeg,idTransportistaSeg,nomTransportista,isMonitoreoEspecializadoT,idLineaTransporteSeg,nomLineaTransporte,idVehiculoSeg,nomVehiculo,placasSeg,marcaSeg,serieSeg,colorSeg,modeloSeg,motorSeg,nomChoferSeg,idTransporteSeg,nomTransporte,idBuqueSeg,nomBuque,numViajeBuqueSeg,idEmbarqueSeg,nomEmbarque,isGpsSeg,isMalEstadoMercanciaSeg,isContinuidadTransitoSeg,idCarreteraSeg,nomCarretera,idTrasladoSeg,nomTraslado,idPaisOrigenSeg,p1.nomPais AS nomPaisOrigen,idPaisOrigenCoberturaSeg,p2.nomPais AS nomPaisOrigenCobertura,idPaisDestinoCoberturaSeg,p3.nomPais AS nomPaisDestinoCobertura,idEstadoOrigenCoberturaSeg,e1.nomEstado AS nomEstadoOrigenCobertura,idEstadoDestinoCoberturaSeg,e2.nomEstado AS nomEstadoDestinoCobertura,municipioOrigenCoberturaSeg,municipioDestinoCoberturaSeg,isRedondoSeg,idPaisDestinoRedondoSeg,p4.nomPais AS nomPaisDestinoRedondo,idEstadoDestinoRedondoSeg,e3.nomEstado AS nomEstadoDestinoRedondo,municipioDestinoRedondoSeg,rutaViajeSeg,idUbicacionBienesSeg,nomUbicacionBien,idPuertoCargaSeg,pa1.nomPuertoAeropuerto AS nomPuertoCarga,idPuertoDescargaSeg,pa2.nomPuertoAeropuerto AS nomPuertoDescarga,mercanciaSeg,idComoditySeg,nomComodity,isCargaSobredimensionadaSeg,idEmpaqueSeg,nomEmpaque,idMonedaSeg,nomMoneda,costoMercanciaSeg,tipoCambioMxnSeg,costoMercanciaMxnSeg,incrementalSeg,isContenedorAseguradoSeg,isRemolqueFullSeg,idTipoContenedorUnoSeg,numContenedorUnoSeg,idTamanoContenedorUnoSeg,c1.nomContenedor AS nomTamanoContenedorUno,idSumaAseguradaContenedorUnoSeg,sumaAseguradaContenedorUnoSeg,idTipoContenedorDosSeg,numContenedorDosSeg,idTamanoContenedorDosSeg,c2.nomContenedor AS nomTamanoContenedorDos,idSumaAseguradaContenedorDosSeg,sumaAseguradaContenedorDosSeg,observacionSeg,idClienteSeg,nomCliente,rfcC,correoC,nomFormaPago,idDomicilioClienteSeg,codigoPostalDC,e5.nomEstado AS estadoDC,municipioDC,coloniaDC,calleDC,numExteriorDC,numInteriorDC,subtotalProveedorSeg,ivaTotalProveedorSeg,totalProveedorSeg,cuotaAsignadaClienteSeg,isCuotaMinimaSeg,ivaAsignadoSeg,subtotalClienteSeg,ivaTotalClienteSeg,totalClienteSeg,idSeguroSafelinkSeg,numOperacionSafelinkSeg,numSeguridadSafelinkSeg,condicionObligatoriaSafelinkSeg,transporteBuqueSafelinkSeg,rutasProgramadasSafelinkSeg,caminosCuotaSafelinkSeg,telefonosCelularesSafelinkSeg,sellosCandadosSafelinkSeg,revisionExhaustivaSafelinkSeg,dimensionesCapacidadSafelinkSeg,estadiaSafelinkSeg,sistemasMonitoreoSafelinkSeg,monitoreoGpsSafelinkSeg,textoDefaultSafelinkSeg,fechaCertificadoSeg,idCotizacionSeg,idFacturaSeg,serieLocalF,folioLocalF,idUsuarioSeg,nomUsuario,fechaAltaSeg,idEstatusSeg,isFijoSeg,isMonitoreoSatelitalSeg,costoMonitoreoSatelitalSeg,isMonitoreoEspecializadoSeg FROM seguros
    LEFT JOIN asegurados ON seguros.idProveedorSeg=asegurados.idAsegurado LEFT JOIN cliente_base ON seguros.idClienteBaseSeg=cliente_base.idClienteBase LEFT JOIN beneficiarios ON seguros.idBeneficiarioSeg=beneficiarios.idBeneficiario LEFT JOIN estados e4 ON beneficiarios.idEstadoB=e4.idEstado LEFT JOIN transportistas ON seguros.idTransportistaSeg=transportistas.idTransportista LEFT JOIN linea_transporte ON seguros.idLineaTransporteSeg=linea_transporte.idLineaTransporte LEFT JOIN vehiculos ON seguros.idVehiculoSeg=vehiculos.idVehiculo LEFT JOIN transportes ON seguros.idTransporteSeg=transportes.idTransporte LEFT JOIN buques ON seguros.idBuqueSeg=buques.idBuque LEFT JOIN embarques ON seguros.idEmbarqueSeg=embarques.idEmbarque LEFT JOIN carreteras ON seguros.idCarreteraSeg=carreteras.idCarretera LEFT JOIN traslados ON seguros.idTrasladoSeg=traslados.idTraslado LEFT JOIN paises p1 ON seguros.idPaisOrigenSeg=p1.idPais LEFT JOIN paises p2 ON seguros.idPaisOrigenCoberturaSeg=p2.idPais LEFT JOIN paises p3 ON seguros.idPaisDestinoCoberturaSeg=p3.idPais LEFT JOIN estados e1 ON seguros.idEstadoOrigenCoberturaSeg=e1.idEstado LEFT JOIN estados e2 ON seguros.idEstadoDestinoCoberturaSeg=e2.idEstado LEFT JOIN paises p4 ON seguros.idPaisDestinoRedondoSeg=p4.idPais LEFT JOIN estados e3 ON seguros.idEstadoDestinoRedondoSeg=e3.idEstado LEFT JOIN ubicaciones_bienes ON seguros.idUbicacionBienesSeg=ubicaciones_bienes.idUbicacionBien LEFT JOIN puerto_aeropuerto pa1 ON seguros.idPuertoCargaSeg=pa1.idPuertoAeropuerto LEFT JOIN puerto_aeropuerto pa2 ON seguros.idPuertoDescargaSeg=pa2.idPuertoAeropuerto LEFT JOIN comodities ON seguros.idComoditySeg=comodities.idComodity LEFT JOIN empaques ON seguros.idEmpaqueSeg=empaques.idEmpaque LEFT JOIN monedas ON seguros.idMonedaSeg=monedas.idMoneda LEFT JOIN contenedores c1 ON seguros.idTamanoContenedorUnoSeg=c1.idContenedor LEFT JOIN contenedores c2 ON seguros.idTamanoContenedorDosSeg=c2.idContenedor LEFT JOIN clientes ON seguros.idClienteSeg=clientes.idCliente LEFT JOIN forma_pago ON clientes.idFormaPagoC=forma_pago.idFormaPago LEFT JOIN domicilio_cliente ON seguros.idDomicilioClienteSeg=domicilio_cliente.idDomicilioCliente LEFT JOIN estados e5 ON domicilio_cliente.idEstadoDC=e5.idEstado LEFT JOIN facturas ON seguros.idFacturaSeg=facturas.idFactura LEFT JOIN usuarios ON seguros.idUsuarioSeg=usuarios.idUsuario WHERE idUsuarioSeg=${idUsuario} ORDER BY isFijoSeg DESC, idSeguro DESC`);
  }

  findAllForFacturas(idFactura: number) {
    return this.segurosRepository.query(`SELECT idSeguro,idProveedorSeg,nomAsegurado,idTipoSolicitudSeg,idClienteBaseSeg,nomClienteBase,idBeneficiarioSeg,nomBeneficiario,rfcB,codigoPostalB,e4.nomEstado AS estadoB,municipioB,coloniaB,calleB,numExteriorB,numInteriorB,nomBeneficiarioDosSeg,numGuiaSeg,fechaCoberturaSeg,horaCoberturaSeg,fechaLlegadaSeg,idTransportistaSeg,nomTransportista,isMonitoreoEspecializadoT,idLineaTransporteSeg,nomLineaTransporte,idVehiculoSeg,nomVehiculo,placasSeg,marcaSeg,serieSeg,colorSeg,modeloSeg,motorSeg,nomChoferSeg,idTransporteSeg,nomTransporte,idBuqueSeg,nomBuque,numViajeBuqueSeg,idEmbarqueSeg,nomEmbarque,isGpsSeg,isMalEstadoMercanciaSeg,isContinuidadTransitoSeg,idCarreteraSeg,nomCarretera,idTrasladoSeg,nomTraslado,idPaisOrigenSeg,p1.nomPais AS nomPaisOrigen,idPaisOrigenCoberturaSeg,p2.nomPais AS nomPaisOrigenCobertura,idPaisDestinoCoberturaSeg,p3.nomPais AS nomPaisDestinoCobertura,idEstadoOrigenCoberturaSeg,e1.nomEstado AS nomEstadoOrigenCobertura,idEstadoDestinoCoberturaSeg,e2.nomEstado AS nomEstadoDestinoCobertura,municipioOrigenCoberturaSeg,municipioDestinoCoberturaSeg,isRedondoSeg,idPaisDestinoRedondoSeg,p4.nomPais AS nomPaisDestinoRedondo,idEstadoDestinoRedondoSeg,e3.nomEstado AS nomEstadoDestinoRedondo,municipioDestinoRedondoSeg,rutaViajeSeg,idUbicacionBienesSeg,nomUbicacionBien,idPuertoCargaSeg,pa1.nomPuertoAeropuerto AS nomPuertoCarga,idPuertoDescargaSeg,pa2.nomPuertoAeropuerto AS nomPuertoDescarga,mercanciaSeg,idComoditySeg,nomComodity,isCargaSobredimensionadaSeg,idEmpaqueSeg,nomEmpaque,idMonedaSeg,nomMoneda,costoMercanciaSeg,tipoCambioMxnSeg,costoMercanciaMxnSeg,incrementalSeg,isContenedorAseguradoSeg,isRemolqueFullSeg,idTipoContenedorUnoSeg,numContenedorUnoSeg,idTamanoContenedorUnoSeg,c1.nomContenedor AS nomTamanoContenedorUno,idSumaAseguradaContenedorUnoSeg,sumaAseguradaContenedorUnoSeg,idTipoContenedorDosSeg,numContenedorDosSeg,idTamanoContenedorDosSeg,c2.nomContenedor AS nomTamanoContenedorDos,idSumaAseguradaContenedorDosSeg,sumaAseguradaContenedorDosSeg,observacionSeg,idClienteSeg,nomCliente,rfcC,correoC,nomFormaPago,idDomicilioClienteSeg,codigoPostalDC,e5.nomEstado AS estadoDC,municipioDC,coloniaDC,calleDC,numExteriorDC,numInteriorDC,subtotalProveedorSeg,ivaTotalProveedorSeg,totalProveedorSeg,cuotaAsignadaClienteSeg,isCuotaMinimaSeg,ivaAsignadoSeg,subtotalClienteSeg,ivaTotalClienteSeg,totalClienteSeg,idSeguroSafelinkSeg,numOperacionSafelinkSeg,numSeguridadSafelinkSeg,condicionObligatoriaSafelinkSeg,transporteBuqueSafelinkSeg,rutasProgramadasSafelinkSeg,caminosCuotaSafelinkSeg,telefonosCelularesSafelinkSeg,sellosCandadosSafelinkSeg,revisionExhaustivaSafelinkSeg,dimensionesCapacidadSafelinkSeg,estadiaSafelinkSeg,sistemasMonitoreoSafelinkSeg,monitoreoGpsSafelinkSeg,textoDefaultSafelinkSeg,fechaCertificadoSeg,idCotizacionSeg,idFacturaSeg,serieLocalF,folioLocalF,idUsuarioSeg,nomUsuario,fechaAltaSeg,idEstatusSeg,isFijoSeg,isMonitoreoSatelitalSeg,costoMonitoreoSatelitalSeg,isMonitoreoEspecializadoSeg FROM seguros
    LEFT JOIN asegurados ON seguros.idProveedorSeg=asegurados.idAsegurado LEFT JOIN cliente_base ON seguros.idClienteBaseSeg=cliente_base.idClienteBase LEFT JOIN beneficiarios ON seguros.idBeneficiarioSeg=beneficiarios.idBeneficiario LEFT JOIN estados e4 ON beneficiarios.idEstadoB=e4.idEstado LEFT JOIN transportistas ON seguros.idTransportistaSeg=transportistas.idTransportista LEFT JOIN linea_transporte ON seguros.idLineaTransporteSeg=linea_transporte.idLineaTransporte LEFT JOIN vehiculos ON seguros.idVehiculoSeg=vehiculos.idVehiculo LEFT JOIN transportes ON seguros.idTransporteSeg=transportes.idTransporte LEFT JOIN buques ON seguros.idBuqueSeg=buques.idBuque LEFT JOIN embarques ON seguros.idEmbarqueSeg=embarques.idEmbarque LEFT JOIN carreteras ON seguros.idCarreteraSeg=carreteras.idCarretera LEFT JOIN traslados ON seguros.idTrasladoSeg=traslados.idTraslado LEFT JOIN paises p1 ON seguros.idPaisOrigenSeg=p1.idPais LEFT JOIN paises p2 ON seguros.idPaisOrigenCoberturaSeg=p2.idPais LEFT JOIN paises p3 ON seguros.idPaisDestinoCoberturaSeg=p3.idPais LEFT JOIN estados e1 ON seguros.idEstadoOrigenCoberturaSeg=e1.idEstado LEFT JOIN estados e2 ON seguros.idEstadoDestinoCoberturaSeg=e2.idEstado LEFT JOIN paises p4 ON seguros.idPaisDestinoRedondoSeg=p4.idPais LEFT JOIN estados e3 ON seguros.idEstadoDestinoRedondoSeg=e3.idEstado LEFT JOIN ubicaciones_bienes ON seguros.idUbicacionBienesSeg=ubicaciones_bienes.idUbicacionBien LEFT JOIN puerto_aeropuerto pa1 ON seguros.idPuertoCargaSeg=pa1.idPuertoAeropuerto LEFT JOIN puerto_aeropuerto pa2 ON seguros.idPuertoDescargaSeg=pa2.idPuertoAeropuerto LEFT JOIN comodities ON seguros.idComoditySeg=comodities.idComodity LEFT JOIN empaques ON seguros.idEmpaqueSeg=empaques.idEmpaque LEFT JOIN monedas ON seguros.idMonedaSeg=monedas.idMoneda LEFT JOIN contenedores c1 ON seguros.idTamanoContenedorUnoSeg=c1.idContenedor LEFT JOIN contenedores c2 ON seguros.idTamanoContenedorDosSeg=c2.idContenedor LEFT JOIN clientes ON seguros.idClienteSeg=clientes.idCliente LEFT JOIN forma_pago ON clientes.idFormaPagoC=forma_pago.idFormaPago LEFT JOIN domicilio_cliente ON seguros.idDomicilioClienteSeg=domicilio_cliente.idDomicilioCliente LEFT JOIN estados e5 ON domicilio_cliente.idEstadoDC=e5.idEstado LEFT JOIN facturas ON seguros.idFacturaSeg=facturas.idFactura LEFT JOIN usuarios ON seguros.idUsuarioSeg=usuarios.idUsuario WHERE idFacturaSeg=${idFactura}`);
  }

  async findOne(id: number) {

    const seguroOne = await this.segurosRepository.query(`SELECT idSeguro,idProveedorSeg,nomAsegurado,idTipoSolicitudSeg,idClienteBaseSeg,nomClienteBase,idBeneficiarioSeg,nomBeneficiario,rfcB,codigoPostalB,e4.nomEstado AS estadoB,municipioB,coloniaB,calleB,numExteriorB,numInteriorB,nomBeneficiarioDosSeg,numGuiaSeg,fechaCoberturaSeg,horaCoberturaSeg,fechaLlegadaSeg,idTransportistaSeg,nomTransportista,isMonitoreoEspecializadoT,idLineaTransporteSeg,nomLineaTransporte,idVehiculoSeg,nomVehiculo,placasSeg,marcaSeg,serieSeg,colorSeg,modeloSeg,motorSeg,nomChoferSeg,idTransporteSeg,nomTransporte,idBuqueSeg,nomBuque,numViajeBuqueSeg,idEmbarqueSeg,nomEmbarque,isGpsSeg,isMalEstadoMercanciaSeg,isContinuidadTransitoSeg,idCarreteraSeg,nomCarretera,idTrasladoSeg,nomTraslado,idPaisOrigenSeg,p1.nomPais AS nomPaisOrigen,idPaisOrigenCoberturaSeg,p2.nomPais AS nomPaisOrigenCobertura,idPaisDestinoCoberturaSeg,p3.nomPais AS nomPaisDestinoCobertura,idEstadoOrigenCoberturaSeg,e1.nomEstado AS nomEstadoOrigenCobertura,idEstadoDestinoCoberturaSeg,e2.nomEstado AS nomEstadoDestinoCobertura,municipioOrigenCoberturaSeg,municipioDestinoCoberturaSeg,isRedondoSeg,idPaisDestinoRedondoSeg,p4.nomPais AS nomPaisDestinoRedondo,idEstadoDestinoRedondoSeg,e3.nomEstado AS nomEstadoDestinoRedondo,municipioDestinoRedondoSeg,rutaViajeSeg,idUbicacionBienesSeg,nomUbicacionBien,idPuertoCargaSeg,pa1.nomPuertoAeropuerto AS nomPuertoCarga,idPuertoDescargaSeg,pa2.nomPuertoAeropuerto AS nomPuertoDescarga,mercanciaSeg,idComoditySeg,nomComodity,isCargaSobredimensionadaSeg,idEmpaqueSeg,nomEmpaque,idMonedaSeg,nomMoneda,costoMercanciaSeg,tipoCambioMxnSeg,costoMercanciaMxnSeg,incrementalSeg,isContenedorAseguradoSeg,isRemolqueFullSeg,idTipoContenedorUnoSeg,numContenedorUnoSeg,idTamanoContenedorUnoSeg,c1.nomContenedor AS nomTamanoContenedorUno,idSumaAseguradaContenedorUnoSeg,sumaAseguradaContenedorUnoSeg,idTipoContenedorDosSeg,numContenedorDosSeg,idTamanoContenedorDosSeg,c2.nomContenedor AS nomTamanoContenedorDos,idSumaAseguradaContenedorDosSeg,sumaAseguradaContenedorDosSeg,observacionSeg,idClienteSeg,nomCliente,rfcC,correoC,nomFormaPago,idDomicilioClienteSeg,codigoPostalDC,e5.nomEstado AS estadoDC,municipioDC,coloniaDC,calleDC,numExteriorDC,numInteriorDC,subtotalProveedorSeg,ivaTotalProveedorSeg,totalProveedorSeg,cuotaAsignadaClienteSeg,isCuotaMinimaSeg,ivaAsignadoSeg,subtotalClienteSeg,ivaTotalClienteSeg,totalClienteSeg,idSeguroSafelinkSeg,numOperacionSafelinkSeg,numSeguridadSafelinkSeg,condicionObligatoriaSafelinkSeg,transporteBuqueSafelinkSeg,rutasProgramadasSafelinkSeg,caminosCuotaSafelinkSeg,telefonosCelularesSafelinkSeg,sellosCandadosSafelinkSeg,revisionExhaustivaSafelinkSeg,dimensionesCapacidadSafelinkSeg,estadiaSafelinkSeg,sistemasMonitoreoSafelinkSeg,monitoreoGpsSafelinkSeg,textoDefaultSafelinkSeg,fechaCertificadoSeg,idCotizacionSeg,idFacturaSeg,serieLocalF,folioLocalF,idUsuarioSeg,nomUsuario,fechaAltaSeg,idEstatusSeg,isFijoSeg,isMonitoreoSatelitalSeg,costoMonitoreoSatelitalSeg,isMonitoreoEspecializadoSeg FROM seguros
    LEFT JOIN asegurados ON seguros.idProveedorSeg=asegurados.idAsegurado LEFT JOIN cliente_base ON seguros.idClienteBaseSeg=cliente_base.idClienteBase LEFT JOIN beneficiarios ON seguros.idBeneficiarioSeg=beneficiarios.idBeneficiario LEFT JOIN estados e4 ON beneficiarios.idEstadoB=e4.idEstado LEFT JOIN transportistas ON seguros.idTransportistaSeg=transportistas.idTransportista LEFT JOIN linea_transporte ON seguros.idLineaTransporteSeg=linea_transporte.idLineaTransporte LEFT JOIN vehiculos ON seguros.idVehiculoSeg=vehiculos.idVehiculo LEFT JOIN transportes ON seguros.idTransporteSeg=transportes.idTransporte LEFT JOIN buques ON seguros.idBuqueSeg=buques.idBuque LEFT JOIN embarques ON seguros.idEmbarqueSeg=embarques.idEmbarque LEFT JOIN carreteras ON seguros.idCarreteraSeg=carreteras.idCarretera LEFT JOIN traslados ON seguros.idTrasladoSeg=traslados.idTraslado LEFT JOIN paises p1 ON seguros.idPaisOrigenSeg=p1.idPais LEFT JOIN paises p2 ON seguros.idPaisOrigenCoberturaSeg=p2.idPais LEFT JOIN paises p3 ON seguros.idPaisDestinoCoberturaSeg=p3.idPais LEFT JOIN estados e1 ON seguros.idEstadoOrigenCoberturaSeg=e1.idEstado LEFT JOIN estados e2 ON seguros.idEstadoDestinoCoberturaSeg=e2.idEstado LEFT JOIN paises p4 ON seguros.idPaisDestinoRedondoSeg=p4.idPais LEFT JOIN estados e3 ON seguros.idEstadoDestinoRedondoSeg=e3.idEstado LEFT JOIN ubicaciones_bienes ON seguros.idUbicacionBienesSeg=ubicaciones_bienes.idUbicacionBien LEFT JOIN puerto_aeropuerto pa1 ON seguros.idPuertoCargaSeg=pa1.idPuertoAeropuerto LEFT JOIN puerto_aeropuerto pa2 ON seguros.idPuertoDescargaSeg=pa2.idPuertoAeropuerto LEFT JOIN comodities ON seguros.idComoditySeg=comodities.idComodity LEFT JOIN empaques ON seguros.idEmpaqueSeg=empaques.idEmpaque LEFT JOIN monedas ON seguros.idMonedaSeg=monedas.idMoneda LEFT JOIN contenedores c1 ON seguros.idTamanoContenedorUnoSeg=c1.idContenedor LEFT JOIN contenedores c2 ON seguros.idTamanoContenedorDosSeg=c2.idContenedor LEFT JOIN clientes ON seguros.idClienteSeg=clientes.idCliente LEFT JOIN forma_pago ON clientes.idFormaPagoC=forma_pago.idFormaPago LEFT JOIN domicilio_cliente ON seguros.idDomicilioClienteSeg=domicilio_cliente.idDomicilioCliente LEFT JOIN estados e5 ON domicilio_cliente.idEstadoDC=e5.idEstado LEFT JOIN facturas ON seguros.idFacturaSeg=facturas.idFactura LEFT JOIN usuarios ON seguros.idUsuarioSeg=usuarios.idUsuario WHERE idSeguro=${id}`);

    const seguroFound = seguroOne[0]
    return seguroFound

  }

  async verifyGuiaExiste(numGuia:string,idSeguro:number) {

    if(idSeguro===0){

      const existeNumGuia = await this.segurosRepository.findOneBy({ numGuiaSeg: numGuia });

      if (existeNumGuia) {
        return {fechaAlta:existeNumGuia.fechaAltaSeg}
      }

      return false;

    }else{

      const existeNumGuia = await this.segurosRepository.findOneBy({ numGuiaSeg: numGuia, idSeguro:Not(idSeguro) });

      if (existeNumGuia) {
        return {fechaAlta:existeNumGuia.fechaAltaSeg}
      }

      return false;

    }

  }

  async findOneContenedor(numContenedor: string,idSeguro:number) {

    if(idSeguro===0){

      const existeContenedorUnoCarga = await this.segurosRepository.findOneBy({ numContenedorUnoSeg: numContenedor });

      if (existeContenedorUnoCarga) {
        return {fechaAlta:existeContenedorUnoCarga.fechaAltaSeg};
      }

      const existeContenedorDosCarga = await this.segurosRepository.findOneBy({ numContenedorDosSeg: numContenedor });

      if (existeContenedorDosCarga) {
        return {fechaAlta:existeContenedorDosCarga.fechaAltaSeg};
      }

      return false;

    }else{

      const existeContenedorUnoCarga = await this.segurosRepository.findOneBy({ numContenedorUnoSeg: numContenedor, idSeguro:Not(idSeguro)});

      if (existeContenedorUnoCarga) {
        return {fechaAlta:existeContenedorUnoCarga.fechaAltaSeg};
      }

      const existeContenedorDosCarga = await this.segurosRepository.findOneBy({ numContenedorDosSeg: numContenedor, idSeguro:Not(idSeguro) });

      if (existeContenedorDosCarga) {
        return {fechaAlta:existeContenedorDosCarga.fechaAltaSeg};
      }

      return false;

    }
  }

  async update(idSeguro: number, seguro: UpdateSegurosDto, idUsuarioReq: number) {

    let tipoCambioMxnVar: number | null = null
    let responseSafeLink: any, updateSeguro: any, costoMercanciaMxnVar: number = 0

    //OBTENEMOS LA FECHA DE HOY EN FORMATO AAAA/MM/DD
    const today = this.getFechaHoy()

    //OBTENEMOS LOS DATOS DE LA EMPRESA
    const empresaFound = await this.empresaRepository.findOneBy({ idEmpresa: 1 });

    if (!empresaFound) {
      throw new HttpException('Empresa no encontrada', HttpStatus.NOT_FOUND);
    }

    const usuarioFound = await this.usuarioRepository.findOneBy({ idUsuario: idUsuarioReq });

    if (!usuarioFound) {
      throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
    }

    //OBTENEMOS LOS DATOS DEL BENEFICIARIO
    const beneficiarioFound = await this.beneficiarioRepository.findOneBy({ idBeneficiario: seguro.idBeneficiarioSeg });

    if (!beneficiarioFound) {
      throw new HttpException('Beneficiario no encontrado', HttpStatus.NOT_FOUND);
    }

    const seguroFound = await this.segurosRepository.findOneBy({ idSeguro: idSeguro });

    if (!seguroFound) {
      throw new HttpException('El seguro no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    //OBTENEMOS EL TOKEN DE SAFELINK
    const tokenSafelink = await this.getTokenSafeLinkService.getTokenSafeLink(usuarioFound);

    let getTipoCambioSafeLink:any;
    try {

      getTipoCambioSafeLink = await axios.get(`${process.env.URL_API_SAFELINK}/getTipoCambio/date/${today}`, { headers: { 'Content-Type': 'application/json', 'x-api-key': `${process.env.API_KEY_SAFELINK}`, 'Authorization': `Bearer ${tokenSafelink}` } });
  
    } catch (error) {

      this.throwErrorService.throwErrorService(
        'Obtenemos datos de safelink',
        error,
        HttpStatus.UNAUTHORIZED
      );

    }    

    tipoCambioMxnVar = Number(getTipoCambioSafeLink.data.data.tipo_cambio)

    //VERIFICAMOS QUE TIPO DE SOLICITUD VAMOS A EDITAR
    //CONTENEDOR
    if (seguroFound.idTipoSolicitudSeg == 18018) {

        const sumaAseguradaContenedor: number = seguro.sumaAseguradaContenedorUnoSeg * tipoCambioMxnVar

        //OBTENEMOS EL ATRIBUTO MARINE DEL CONTENEDOR DE SAFELINK
        const idAtributoMarineContenedor = await this.getAtributoMarineSafelinkContenedor(seguro.idTipoContenedorUnoSeg, sumaAseguradaContenedor, seguro, tokenSafelink, beneficiarioFound.idBeneficiarioSafeLink);        

        //OBTENEMOS LAS CONDICIONES DE LA POLIZA
        const {condicionObligatoriaSafelinkSeg, transporteBuqueSafelinkSeg, rutasProgramadasSafelinkSeg, caminosCuotaSafelinkSeg,telefonosCelularesSafelinkSeg, sellosCandadosSafelinkSeg, revisionExhaustivaSafelinkSeg, dimensionesCapacidadSafelinkSeg, estadiaSafelinkSeg, sistemasMonitoreoSafelinkSeg, monitoreoGpsSafelinkSeg, textoDefaultSafelinkSeg} = await this.getCondicionesPolizaSafelink(idAtributoMarineContenedor,seguro.idEstadoOrigenCoberturaSeg,seguro.idEstadoDestinoCoberturaSeg,seguro.idComoditySeg,tokenSafelink,seguroFound.idTipoSolicitudSeg);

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
          idEstadoDestinoRedondo: Boolean(seguro.isRedondoSeg) ? seguro.idEstadoDestinoRedondoSeg : null,
          ciudadDestinoRedondo: Boolean(seguro.isRedondoSeg) ? seguro.municipioDestinoRedondoSeg : null,
          datosAdicionales: seguro.observacionSeg,
          ruta: seguro.rutaViajeSeg,
          referencias: seguro.numGuiaSeg,
          ventaClienteFinal: null,
        }

        try {

          //MANDAMOS DATOS PARA AGREGAR LA SOLICITUD
          responseSafeLink = await axios.post(`${process.env.URL_API_SAFELINK}/updateOperacion/${seguroFound.idSeguroSafelinkSeg}`, addSeguroSafeLink, { headers: { 'Content-Type': 'application/json', 'x-api-key': `${process.env.API_KEY_PRUEBAS_SAFELINK}`, 'Authorization': `Bearer ${tokenSafelink}` } });
      
        } catch (error) {

          this.throwErrorService.throwErrorService(
            'Obtenemos datos de safelink',
            error,
            HttpStatus.UNAUTHORIZED
          );

        }

      }

      //OBTENEMOS LOS DATOS RESTANTES DEL CONTENEDOR
      const seguroContenedor: CreateSegurosDto = await this.procesoContenedor(seguro, empresaFound)

      updateSeguro = {
        idClienteBaseSeg: seguroContenedor.idClienteBaseSeg,
        idBeneficiarioSeg: seguroContenedor.idBeneficiarioSeg,
        nomBeneficiarioDosSeg: seguroContenedor.nomBeneficiarioDosSeg,
        numGuiaSeg: seguroContenedor.numGuiaSeg,
        idTipoContenedorUnoSeg: seguroContenedor.idTipoContenedorUnoSeg,
        numContenedorUnoSeg: seguroContenedor.numContenedorUnoSeg,
        idTamanoContenedorUnoSeg: seguroContenedor.idTamanoContenedorUnoSeg,
        idSumaAseguradaContenedorUnoSeg: seguroContenedor.idSumaAseguradaContenedorUnoSeg,
        sumaAseguradaContenedorUnoSeg: seguroContenedor.sumaAseguradaContenedorUnoSeg,
        idMonedaSeg: 2,
        fechaCoberturaSeg: seguroContenedor.fechaCoberturaSeg,
        horaCoberturaSeg: seguroContenedor.horaCoberturaSeg,
        fechaLlegadaSeg: seguroContenedor.fechaLlegadaSeg,
        idCarreteraSeg: seguroContenedor.idCarreteraSeg,
        idPaisOrigenCoberturaSeg: seguroContenedor.idPaisOrigenCoberturaSeg,
        idPaisDestinoCoberturaSeg: seguroContenedor.idPaisDestinoCoberturaSeg,
        idEstadoOrigenCoberturaSeg: seguroContenedor.idEstadoOrigenCoberturaSeg,
        idEstadoDestinoCoberturaSeg: seguroContenedor.idEstadoDestinoCoberturaSeg,
        municipioOrigenCoberturaSeg: seguroContenedor.municipioOrigenCoberturaSeg,
        municipioDestinoCoberturaSeg: seguroContenedor.municipioDestinoCoberturaSeg,
        isRedondoSeg: Boolean(seguroContenedor.isRedondoSeg),
        idPaisDestinoRedondoSeg: seguroContenedor.idPaisDestinoRedondoSeg,
        idEstadoDestinoRedondoSeg: seguroContenedor.idEstadoDestinoRedondoSeg,
        municipioDestinoRedondoSeg: seguroContenedor.municipioDestinoRedondoSeg,
        rutaViajeSeg:seguroContenedor.rutaViajeSeg,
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

        //SAFELINK
        tipoCambioMxnSeg: tipoCambioMxnVar,
        idSeguroSafelinkSeg: responseSafeLink?.data.data.id || null,
        numOperacionSafelinkSeg: responseSafeLink?.data.data.no_operacion || null,
        numSeguridadSafelinkSeg: responseSafeLink?.data.data.no_seguridad || null,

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

        subtotalProveedorSeg: responseSafeLink?.data.data.totalOperacion.subTotal || null,
        ivaTotalProveedorSeg: responseSafeLink?.data.data.totalOperacion.montoIva || null,
        totalProveedorSeg: responseSafeLink?.data.data.totalOperacion.importe || null,

      };

      //CARGA
    } else {

      //SI ES DIFERENTE DE PESO MXN SE OBTIENE EL TIPO DE CAMBIO
      if (seguro.idMonedaSeg != 1) {
        costoMercanciaMxnVar = tipoCambioMxnVar * seguro.costoMercanciaSeg
      } else {
        costoMercanciaMxnVar = seguro.costoMercanciaSeg
      }

      //VERIFICAMOS SI LA SOLICITUD NECESITA MONITOREO ESPECIALIZADO
      const isMonitoreoEspecializadoSeg = await this.calcularMonitoreoEspecializado(seguro.idComoditySeg, seguro.idTransportistaSeg, costoMercanciaMxnVar, tipoCambioMxnVar);

      //OBTENEMOS EL ATRIBUTO MARINE DE SAFELINK DE CARGA
      const {idAtributoMarineCarga,idOficinaProducto} = await this.getPolizaAutomaticaSafelinkCarga(seguro, tokenSafelink, beneficiarioFound.idBeneficiarioSafeLink, costoMercanciaMxnVar);

      //OBTENEMOS LAS CONDICIONES DE LA POLIZA
      const {condicionObligatoriaSafelinkSeg, transporteBuqueSafelinkSeg, rutasProgramadasSafelinkSeg, caminosCuotaSafelinkSeg,telefonosCelularesSafelinkSeg, sellosCandadosSafelinkSeg, revisionExhaustivaSafelinkSeg, dimensionesCapacidadSafelinkSeg, estadiaSafelinkSeg, sistemasMonitoreoSafelinkSeg, monitoreoGpsSafelinkSeg, textoDefaultSafelinkSeg} = await this.getCondicionesPolizaSafelink(idAtributoMarineCarga,seguro.idEstadoOrigenCoberturaSeg,seguro.idEstadoDestinoCoberturaSeg,seguro.idComoditySeg,tokenSafelink,seguroFound.idTipoSolicitudSeg);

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
          idEstadoDestinoRedondo: Boolean(seguro.isRedondoSeg) ? seguro.idEstadoDestinoRedondoSeg : null,
          ciudadDestinoRedondo: Boolean(seguro.isRedondoSeg) ? seguro.municipioDestinoRedondoSeg : null,
          porcentajeIncrementable: seguro.incrementalSeg,
          mysafelink: process.env.ID_MY_SAFELINK,
          datosAdicionales: seguro.observacionSeg,
          ruta: seguro.rutaViajeSeg,
          referencias: seguro.numGuiaSeg,
          ventaClienteFinal: null
        }

        try {

          //MANDAMOS DATOS PARA AGREGAR LA SOLICITUD DE CARGA
          responseSafeLink = await axios.post(`${process.env.URL_API_SAFELINK}/updateOperacion/${seguroFound.idSeguroSafelinkSeg}`, addSeguroSafeLinkCarga, { headers: { 'Content-Type': 'application/json', 'x-api-key': `${process.env.API_KEY_PRUEBAS_SAFELINK}`, 'Authorization': `Bearer ${tokenSafelink}` } });
      
        } catch (error) {

          this.throwErrorService.throwErrorService(
            'Obtenemos datos de safelink',
            error,
            HttpStatus.UNAUTHORIZED
          );

        }

      }

      updateSeguro = {
        idTipoSolicitudSeg:idOficinaProducto,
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
        isCargaSobredimensionadaSeg: Boolean(seguro.isCargaSobredimensionadaSeg),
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

        //SAFELINK
        tipoCambioMxnSeg: tipoCambioMxnVar,
        idSeguroSafelinkSeg: responseSafeLink?.data.data.id || null,
        numOperacionSafelinkSeg: responseSafeLink?.data.data.no_operacion || null,
        numSeguridadSafelinkSeg: responseSafeLink?.data.data.no_seguridad || null,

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

        subtotalProveedorSeg: responseSafeLink?.data.data.totalOperacion.subTotal || null,
        ivaTotalProveedorSeg: responseSafeLink?.data.data.totalOperacion.montoIva || null,
        totalProveedorSeg: responseSafeLink?.data.data.totalOperacion.importe || null,
      }

    }

    const seguroUpdate = Object.assign(seguroFound, updateSeguro);
    const seguroSave = await this.segurosRepository.save(seguroUpdate);

    if (!seguroSave) {
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora = { idUsuarioB: idUsuarioReq, nomTablaB: 'SEGUROS', idAccionB: 2, idRegistroB: idSeguro }
    await this.bitacoraService.registerBitacora(bitacora);

    //SE REGRESA EL SEGURO ACTUALIZADO PARA MOSTRAR EL AVISO DE MONITOREO ESPECIALIZADO
    return this.findOne(idSeguro)
  }

  //UNA SOLICITUD DE CARGA NECESITA MONITOREO ESPECIALIZADO SI EL COMODITY ES DE LOS INDICADOS,
  //EL COSTO ES IGUAL O MAYOR A 25,000 USD (TIPO DE CAMBIO DE SAFELINK) Y LA TRANSPORTISTA LO REQUIERE
  async calcularMonitoreoEspecializado(idComodity: number | null, idTransportista: number | null, costoMercanciaMxn: number, tipoCambioUsd: number | null): Promise<boolean> {
    if (!(Number(idComodity) > 0) || !(Number(idTransportista) > 0)) return false;

    if (!isMontoMonitoreoEspecializado(costoMercanciaMxn, Number(tipoCambioUsd))) return false;

    const [transportista] = await this.segurosRepository.query(
      `SELECT isMonitoreoEspecializadoT FROM transportistas WHERE idTransportista=?`, [Number(idTransportista)]
    );
    if (!transportista || !Boolean(Number(transportista.isMonitoreoEspecializadoT))) return false;

    const [comodity] = await this.segurosRepository.query(
      `SELECT nomComodity FROM comodities WHERE idComodity=?`, [Number(idComodity)]
    );
    return isComodityMonitoreoEspecializado(comodity?.nomComodity);
  }

  async certificarSafeLink(idSeguro: number, seguro: UpdateSegurosDto, idUsuarioReq: number) {

    let updateSeguro: any

    //OBTENEMOS LA FECHA DE HOY EN FORMATO AAAA/MM/DD
    const today = this.getFechaHoy()
    const dateTime = this.getFechaHoraHoy()

    const usuarioFound = await this.usuarioRepository.findOneBy({ idUsuario: idUsuarioReq });

    if (!usuarioFound) {
      throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
    }

    //OBTENEMOS LOS DATOS DEL BENEFICIARIO
    const beneficiarioFound = await this.beneficiarioRepository.findOneBy({ idBeneficiario: seguro.idBeneficiarioSeg });

    if (!beneficiarioFound) {
      throw new HttpException('Beneficiario no encontrado', HttpStatus.NOT_FOUND);
    }

    const seguroFound = await this.segurosRepository.findOneBy({ idSeguro: idSeguro });

    if (!seguroFound) {
      throw new HttpException('El seguro no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    //OBTENEMOS EL TOKEN DE SAFELINK
    const tokenSafelink = await this.getTokenSafeLinkService.getTokenSafeLink(usuarioFound);

    //CORREO AL QUE SE MANDARA CERTIFICADO
    const emails = [process.env.EMAIL_PERSONAL_SAC];

    try {

      //CERTIFICAMOS LA SOLICUTUD
      await axios.post(`${process.env.URL_API_SAFELINK}/certificarOperacion/${seguroFound.idSeguroSafelinkSeg}`, emails, { headers: { 'Content-Type': 'application/json', 'x-api-key': `${process.env.API_KEY_SAFELINK}`, 'Authorization': `Bearer ${tokenSafelink}` } });
  
    } catch (error) {

      this.throwErrorService.throwErrorService(
        'Certificar draft',
        error,
        HttpStatus.UNAUTHORIZED
      );

    }

    //VERIFICAMOS QUE TIPO DE SOLICITUD VAMOS A EDITAR
    //CONTENEDOR
    if (seguroFound.idTipoSolicitudSeg == 18018) {

      const sumaAseguradaContenedor: number = seguro.sumaAseguradaContenedorUnoSeg * Number(seguro.tipoCambioMxnSeg)

      updateSeguro = {
        idEstatusSeg: 2,
        fechaCertificadoSeg: dateTime,
        sumaAseguradaContenedorUnoSeg: sumaAseguradaContenedor
      }

      //CARGA
    } else {

      let sumaAseguradaContenedorUno: number = 0, sumaAseguradaContenedorDos: number = 0

      if (seguro.isContenedorAseguradoSeg) {

        sumaAseguradaContenedorUno = seguro.sumaAseguradaContenedorUnoSeg * Number(seguro.tipoCambioMxnSeg)

        if (seguro.isRemolqueFullSeg) {
          sumaAseguradaContenedorDos = seguro.sumaAseguradaContenedorDosSeg * Number(seguro.tipoCambioMxnSeg)
        }
      }

      updateSeguro = {
        idEstatusSeg: 2,
        fechaCertificadoSeg: dateTime,
        sumaAseguradaContenedorUnoSeg: sumaAseguradaContenedorUno,
        sumaAseguradaContenedorDosSeg: sumaAseguradaContenedorDos
      }

    }

    const seguroUpdate = Object.assign(seguroFound, updateSeguro);
    const seguroSave = await this.segurosRepository.save(seguroUpdate);

    if (!seguroSave) {
      throw new HttpException('Error al actualizar el seguro', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora = { idUsuarioB: idUsuarioReq, nomTablaB: 'SEGUROS', idAccionB: 7, idRegistroB: idSeguro }
    await this.bitacoraService.registerBitacora(bitacora);

    return 'ok'
  }

  async saveCalculoCostos(idSeguro: number, seguro: SaveCalculoDto, idUsuarioReq: number) {

    const seguroFound = await this.segurosRepository.findOneBy({ idSeguro: idSeguro });

    if (!seguroFound) {
      throw new HttpException('El seguro no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    if (seguro.idCotizacionSeg != 0) {
      const cotizacionFound = await this.cotizacionesRepository.findOneBy({ idCotizacion: seguro.idCotizacionSeg })

      if (!cotizacionFound) {
        throw new HttpException('La cotizacion no existe', HttpStatus.NOT_FOUND);//codigo 404
      }

      //CARGA
      if (cotizacionFound.idTipoCotizacionCot == 1) {

        if (cotizacionFound.cuotaSeguroCot != seguro.cuotaAsignadaClienteSeg) {
          seguro.idCotizacionSeg = 0
        } else {
          //ACTUALIZAMOS EL ESTADO DE COTIZACION A PROCESADA
          await this.cotizacionesRepository.update(
            {
              idCotizacion: seguro.idCotizacionSeg
            }, // Criterio: donde el ID esté en la lista userIds
            { idEstatusCot: seguro.idEstatusSeg } // Valores a actualizar es un 3
          )

        }

        //CONTENEDOR
      } else {

        if (cotizacionFound.costoContenedorSecoCot != seguro.subtotalClienteSeg && cotizacionFound.costoContenedorRefrigeradoCot != seguro.subtotalClienteSeg && cotizacionFound.costoContenedorIsotanqueCot != seguro.subtotalClienteSeg) {
          seguro.idCotizacionSeg = 0
        } else {
          //ACTUALIZAMOS EL ESTADO DE COTIZACION A PROCESADA
          await this.cotizacionesRepository.update(
            {
              idCotizacion: seguro.idCotizacionSeg
            }, // Criterio: donde el ID esté en la lista userIds
            { idEstatusCot: seguro.idEstatusSeg } // Valores a actualizar es un 3
          )

        }

      }

    }

    //MONITOREO SATELITAL: SOLO EN CARGA CON MONITOREO ACTIVO; EL COSTO DEBE SER EL VIGENTE DE LA EMPRESA
    const llevaMonitoreo = seguroFound.isMonitoreoSatelitalSeg && SegurosService.TIPOS_CARGA.includes(Number(seguroFound.idTipoSolicitudSeg));
    if (llevaMonitoreo) {
      const empresaFound = await this.empresaRepository.findOneBy({ idEmpresa: 1 });
      const costoMonitoreoEmpresa = Number(empresaFound?.costoMonitoreoSatelitalE ?? 0);

      if (Math.abs(Number(seguro.costoMonitoreoSatelitalSeg ?? 0) - costoMonitoreoEmpresa) > 0.009) {
        throw new HttpException('El costo del monitoreo satelital cambió, vuelve a ejecutar el cálculo', HttpStatus.CONFLICT);
      }
      seguro.costoMonitoreoSatelitalSeg = costoMonitoreoEmpresa;
    } else {
      seguro.costoMonitoreoSatelitalSeg = 0;
    }

    const seguroUpdate = Object.assign(seguroFound, seguro);
    const seguroSave = await this.segurosRepository.save(seguroUpdate);

    if (!seguroSave) {
      throw new HttpException('Error al actualizar el seguro', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora = { idUsuarioB: idUsuarioReq, nomTablaB: 'SEGUROS', idAccionB: 9, idRegistroB:idSeguro }
    await this.bitacoraService.registerBitacora(bitacora);

    return 'ok'

  }

  async fijarSeguro(idSeguro: number) {

    const seguroFound = await this.segurosRepository.findOneBy({ idSeguro: idSeguro });

    if (!seguroFound) {
      throw new HttpException('El seguro no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    //ACTUALIZAMOS EL DATO DE FIJAR O NO
    await this.segurosRepository.update(
      {
        idSeguro: idSeguro
      }, // Criterio: donde el ID esté en la lista userIds
      { isFijoSeg: !seguroFound.isFijoSeg } // Valores a actualizar
    )

    return !seguroFound.isFijoSeg;
  }

  async monitoreoSatelital(idSeguro: number) {

    const seguroFound = await this.segurosRepository.findOneBy({ idSeguro: idSeguro });

    if (!seguroFound) {
      throw new HttpException('El seguro no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    //SOLO SEGUROS DE CARGA (ESTANDAR Y DEDUCIBLE 0)
    if (!SegurosService.TIPOS_CARGA.includes(Number(seguroFound.idTipoSolicitudSeg))) {
      throw new HttpException('El monitoreo satelital solo aplica para seguros de carga', HttpStatus.CONFLICT);
    }

    //SOLO CERTIFICADOS SIN CALCULAR NI FACTURAR: DESPUES YA NO CUADRARIAN LOS IMPORTES
    if (Number(seguroFound.idEstatusSeg) !== 2 || Number(seguroFound.idFacturaSeg) !== 0) {
      throw new HttpException('Solo se puede modificar el monitoreo satelital en seguros certificados sin calcular', HttpStatus.CONFLICT);
    }

    //ACTUALIZAMOS EL DATO DEL MONITOREO SATELITAL
    await this.segurosRepository.update(
      {
        idSeguro: idSeguro
      }, // Criterio: donde el ID esté en la lista userIds
      { isMonitoreoSatelitalSeg: !seguroFound.isMonitoreoSatelitalSeg } // Valores a actualizar
    )

    return !seguroFound.isMonitoreoSatelitalSeg;
  }

  async sendSolicitudSafeLink(idSeguro: number, idUsuarioReq: number) {

    let tipoCambioMxnVar: number | null = null
    let sendSeguroSafeLink: any, sumaAseguradaContenedor: number = 0
    let updateSeguro: any

    //OBTENEMOS LA FECHA DE HOY EN FORMATO AAAA/MM/DD
    const today = this.getFechaHoy();
    const dateTime = this.getFechaHoraHoy();

    const usuarioFound = await this.usuarioRepository.findOneBy({ idUsuario: idUsuarioReq });

    if (!usuarioFound) {
      throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
    }

    const seguroFound = await this.segurosRepository.findOneBy({ idSeguro: idSeguro });

    if (!seguroFound) {
      throw new HttpException('El seguro no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    //OBTENEMOS LOS DATOS DEL BENEFICIARIO
    const beneficiarioFound = await this.beneficiarioRepository.findOneBy({ idBeneficiario: seguroFound.idBeneficiarioSeg });

    if (!beneficiarioFound) {
      throw new HttpException('Beneficiario no encontrado', HttpStatus.NOT_FOUND);
    }

    //OBTENEMOS EL TOKEN DE SAFELINK
    const tokenSafelink = await this.getTokenSafeLinkService.getTokenSafeLink(usuarioFound);

    let getTipoCambioSafeLink:any;
    try {

      getTipoCambioSafeLink = await axios.get(`${process.env.URL_API_SAFELINK}/getTipoCambio/date/${today}`, { headers: { 'Content-Type': 'application/json', 'x-api-key': `${process.env.API_KEY_SAFELINK}`, 'Authorization': `Bearer ${tokenSafelink}` } });
  
    } catch (error) {

      this.throwErrorService.throwErrorService(
        'Obtenemos datos de safelink',
        error,
        HttpStatus.UNAUTHORIZED
      );

    }

    tipoCambioMxnVar = Number(getTipoCambioSafeLink.data.data.tipo_cambio);

    //VERIFICAMOS QUE TIPO DE SOLICITUD VAMOS A EDITAR
    //CONTENEDOR
    if (seguroFound.idTipoSolicitudSeg == 18018) {

      sumaAseguradaContenedor = Number(seguroFound.sumaAseguradaContenedorUnoSeg) * tipoCambioMxnVar

      //OBTENEMOS EL ATRIBUTO MARINE DEL CONTENEDOR DE SAFELINK
      const idAtributoMarineContenedor = await this.getAtributoMarineSafelinkContenedor(Number(seguroFound.idTipoContenedorUnoSeg), sumaAseguradaContenedor, seguroFound, tokenSafelink, beneficiarioFound.idBeneficiarioSafeLink);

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
      }

      //CARGA
    } else {

      //OBTENEMOS EL ATRIBUTO MARINE DE SAFELINK DE CARGA
      const {idAtributoMarineCarga,idOficinaProducto} = await this.getPolizaAutomaticaSafelinkCarga(seguroFound, tokenSafelink, beneficiarioFound.idBeneficiarioSafeLink, Number(seguroFound.costoMercanciaMxnSeg));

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
        deducible: seguroFound.idTipoSolicitudSeg===18013 ? true : false,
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
        ventaClienteFinal: null
      }

    }

    let responseSafeLink:any;
    try {

      //MANDAMOS DATOS PARA AGREGAR LA SOLICITUD
      responseSafeLink = await axios.post(`${process.env.URL_API_SAFELINK}/genDraft`, sendSeguroSafeLink, { headers: { 'Content-Type': 'application/json', 'x-api-key': `${process.env.API_KEY_SAFELINK}`, 'Authorization': `Bearer ${tokenSafelink}` } });
  
    } catch (error) {
      this.throwErrorService.throwErrorService(
        'Obtenemos datos de safelink',
        error,
        HttpStatus.UNAUTHORIZED
      );

    }

    updateSeguro = {
      idMonedaSeg: 1,
      sumaAseguradaContenedorUnoSeg: sumaAseguradaContenedor,
      tipoCambioMxnVar:tipoCambioMxnVar,
      //SAFELINK
      idEstatusSeg: 2,
      idSeguroSafelinkSeg: responseSafeLink.data.data.id,
      numOperacionSafelinkSeg: responseSafeLink.data.data.no_operacion,
      numSeguridadSafelinkSeg: responseSafeLink.data.data.no_seguridad,
      fechaCertificadoSeg: dateTime,

      subtotalProveedorSeg: responseSafeLink.data.data.totalOperacion.subTotal,
      ivaTotalProveedorSeg: responseSafeLink.data.data.totalOperacion.montoIva,
      totalProveedorSeg: responseSafeLink.data.data.totalOperacion.importe,
    }

    const seguroUpdate = Object.assign(seguroFound, updateSeguro);
    const seguroSave = await this.segurosRepository.save(seguroUpdate);

    if (!seguroSave) {
      throw new HttpException('Error al actualizar el seguro', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora = { idUsuarioB: idUsuarioReq, nomTablaB: 'SEGUROS', idAccionB: 7, idRegistroB: idSeguro }
    await this.bitacoraService.registerBitacora(bitacora);

    return 'ok'
  }

  async downloadCertificadoPdf(idSeguroSafeLink: number, idUsuarioReq: number) {
    const usuarioFound = await this.usuarioRepository.findOneBy({
      idUsuario: idUsuarioReq,
    });

    if (!usuarioFound) {
      throw new HttpException(
        'Usuario no encontrado',
        HttpStatus.NOT_FOUND,
      );
    }

    const tokenSafelink =
      await this.getTokenSafeLinkService.getTokenSafeLink(usuarioFound);

    try {
      const responseSafeLink = await axios.get(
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

  async remove(id: number, idUsuarioReq: number) {
    const seguroFound = await this.segurosRepository.findOneBy({ idSeguro: id });

    if (!seguroFound) {
      throw new HttpException('El seguro no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const seguroDelete = await this.segurosRepository.query(`DELETE FROM seguros WHERE idSeguro=${id}`);

    if (!seguroDelete) {
      throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora = { idUsuarioB: idUsuarioReq, nomTablaB: 'SEGUROS', idAccionB: 5, idRegistroB: id }
    await this.bitacoraService.registerBitacora(bitacora);

    return 'ok'
  }

  //COMPLEMENTOS
  //GUARDAMOS EL SEGURO SOLO LO GUARDA
  async createSeguro(seguro: CreateSegurosDto, idUsuarioReq: number) {
    //GUARDAMOS LA SOLICITUD DE SEGURO
    const newSeguro = this.segurosRepository.create(seguro);
    const seguroSave = await this.segurosRepository.save(newSeguro);

    if (!seguroSave) {
      throw new HttpException('Error al registrar el seguro', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora = { idUsuarioB: idUsuarioReq, nomTablaB: 'SEGUROS', idAccionB: 1, idRegistroB: seguroSave.idSeguro }

    await this.bitacoraService.registerBitacora(bitacora);

    return Number(seguroSave.idSeguro);
  }

  //HACEMOS EL PROCESO DE UN CONTENEDOR
  async procesoContenedor(seguro: any, empresaFound: Empresa) {

    //VERIFICAMOS SI EL CONTENEDOR UNO ES SECA O REFRIGERADA
    //SECA
    if (seguro.idTipoContenedorUnoSeg == 1) {

      //COSTO CONTENEDOR SECO UNO PARA CLIENTE
      seguro.costoContenedorUnoClienteSeg = Number(empresaFound.costoContenedorSecoSafeSacE);
      seguro.subtotalClienteSeg = Number(empresaFound.costoContenedorSecoSafeSacE);

      //REFRIGERADA
    } else if (seguro.idTipoContenedorUnoSeg == 4) {
      //COSTO CONTENEDOR REFRIGERADO PARA CLIENTE
      seguro.costoContenedorUnoClienteSeg = Number(empresaFound.costoContenedorRefrigeradoSafeSacE);
      seguro.subtotalClienteSeg = Number(empresaFound.costoContenedorRefrigeradoSafeSacE);

      //ISOTANQUE
    } else if (seguro.idTipoContenedorUnoSeg == 5) {

      //COSTO CONTENEDOR ISOTANQUE PARA CLIENTE
      seguro.costoContenedorUnoClienteSeg = Number(empresaFound.costoContenedorIsotanqueSafeSacE);
      seguro.subtotalClienteSeg = Number(empresaFound.costoContenedorIsotanqueSafeSacE);

    }

    return seguro;
  }

  //OBTENEMOS EL ATRIBUTO MARINE PARA LA CARGA
  async getPolizaAutomaticaSafelinkCarga(seguro: any, tokenSafelink: string, idBeneficiarioSafelink: number, costoMercanciaMxnVar: number) {

    const poliza = {
      idOficinaProducto: 17980,
      idRazonSocial: process.env.ID_RAZON_SOCIAL_SAFELINK,
      idBeneficiario: idBeneficiarioSafelink,
      idMoneda: 1,
      sumaAsegurada: costoMercanciaMxnVar,
      idModalidad: seguro.idTransporteSeg,
      idEstadoDestino: seguro.idEstadoDestinoCoberturaSeg,
      idEstadoOrigen: seguro.idEstadoOrigenCoberturaSeg,
      idCommodity: seguro.idComoditySeg
    }

    try {

      const response = await axios.post(`${process.env.URL_API_SAFELINK}/getPolizaAutomatica`,poliza,{
        headers: { 'Content-Type': 'application/json', 'x-api-key': `${process.env.API_KEY_SAFELINK}`, 'Authorization': `Bearer ${tokenSafelink}` }
      });

      return {
        idOficinaProducto:Boolean(response.data.payload.atributo.is_deducible) ? 18013 : 17980,
        idAtributoMarineCarga:response.data.payload.atributo.id
      };
  
    } catch (error) {

      this.throwErrorService.throwErrorService(
        'Obtenemos los datos de findAtributoCarga',
        error,
        HttpStatus.UNAUTHORIZED
      );

    }

  }

  //OBTENEMOS EL ATRIBUTO MARINE PARA EL CONTENEDOR
  async getAtributoMarineSafelinkContenedor(idTipoContenedorSafeLink: number, sumaAseguradaContenedor: number, seguro: any, tokenSafelink: string, idBeneficiarioSafelink: number) {

    try {

      const response = await axios.get(`${process.env.URL_API_SAFELINK}/findAtributoMarine`, {
      params: {
          idOficinaProducto: 18018,
          idMoneda: 1,
          idTipoContenedor: idTipoContenedorSafeLink,
          sumaAsegurada: sumaAseguradaContenedor,
          idBeneficiario: idBeneficiarioSafelink,
          idPaisOrigen: seguro.idPaisOrigenCoberturaSeg,
          idPaisDestino: seguro.idPaisDestinoCoberturaSeg,
        }, headers: { 'Content-Type': 'application/json', 'x-api-key': `${process.env.API_KEY_SAFELINK}`, 'Authorization': `Bearer ${tokenSafelink}` }
      });

      return response.data.atributo.id;
  
    } catch (error) {

      this.throwErrorService.throwErrorService(
        'Obtenemos el findAtributoContenedor',
        error,
        HttpStatus.UNAUTHORIZED
      );

    }

  }

  //OBTENEMOS LAS CODICIONES DE LA POLIZA PARA LA CARGA
  async getCondicionesPolizaSafelink(idAtributoMarine:number,idEstadoOrigen:number,idEstadoDestino:number,idCommodity:number,tokenSafelink:string,idTipoSolicitud:number){

    let body:any
    if(idTipoSolicitud===18018){
      body={
        idAtributoMarine: idAtributoMarine,
        idRazonSocial: process.env.ID_RAZON_SOCIAL_SAFELINK,
        idEstadoOrigen: idEstadoOrigen,
        idEstadoDestino: idEstadoDestino
      }
    }else{
      body={
        idAtributoMarine: idAtributoMarine,
        idRazonSocial: process.env.ID_RAZON_SOCIAL_SAFELINK,
        idEstadoOrigen: idEstadoOrigen,
        idEstadoDestino: idEstadoDestino,
        idCommodity: idCommodity
      }
    }
    

    try {

      const response = await axios.post(`${process.env.URL_API_SAFELINK}/getCondicionesPoliza`, 
        body,
        {
          headers: { 
            'Content-Type': 'application/json', 
            'x-api-key': `${process.env.API_KEY_SAFELINK}`, 
            'Authorization': `Bearer ${tokenSafelink}` }
        }
      );

      return {
        condicionObligatoriaSafelinkSeg: response.data.condicionesGenerales.condicion_obligatoria,
        transporteBuqueSafelinkSeg: response.data.condicionesGenerales.transporte_buque,
        rutasProgramadasSafelinkSeg: response.data.condicionesGenerales.rutas_programadas,
        caminosCuotaSafelinkSeg: response.data.condicionesGenerales.caminos_cuota,
        telefonosCelularesSafelinkSeg:response.data.condicionesGenerales.telefonos_celulares,
        sellosCandadosSafelinkSeg: response.data.condicionesGenerales.sellos_candados,
        revisionExhaustivaSafelinkSeg: response.data.condicionesGenerales.revision_exhaustiva,
        dimensionesCapacidadSafelinkSeg: response.data.condicionesGenerales.dimensiones_capacidad,
        estadiaSafelinkSeg: response.data.condicionesGenerales.estadia,
        sistemasMonitoreoSafelinkSeg: response.data.condicionesGenerales.sistemas_monitoreo,
        monitoreoGpsSafelinkSeg: response.data.condicionesGenerales.monitoreo_gps,
        textoDefaultSafelinkSeg: response.data.textoDefault,
      };
  
    } catch (error) {

      this.throwErrorService.throwErrorService(
        'Obtenemos las condiciones de las polizas',
        error,
        HttpStatus.UNAUTHORIZED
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
      parts.find(part => part.type === type)?.value ?? '';

    return `${get('year')}-${get('month')}-${get('day')} ${get('hour')}:${get('minute')}:${get('second')}`;
  }

  getFechaHoy() {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Mexico_City',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date());
  }

  getHora() {
    return new Date().toLocaleTimeString('es-MX', {
      timeZone: 'America/Mexico_City',
      hour12: false
    })
  }
}
