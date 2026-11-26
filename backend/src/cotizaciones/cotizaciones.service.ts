import { ForbiddenException, HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { CreateCotizacionesDto } from './dto/create-cotizaciones.dto';
import { UpdateCotizacionesDto } from './dto/update-cotizaciones.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { Cotizaciones } from './entities/cotizaciones.entity';
import { AgentesCotizacion } from './entities/agentes-cotizacion.entity';
import { SendMailService } from './utils/send-cotizacion-mail.service';
import { PdfCotizacionService } from './utils/generar-cotizacion.service';
import { BitacoraService } from 'src/bitacora/bitacora.service';

//PERFIL DEL PERSONAL DEL CLIENTE: SOLO VE LOS CLIENTES DE SU CLIENTE BASE Y SUS PROPIOS AGENTES
const PERFIL_PERSONAL_CLIENTE = 3;

export interface UsuarioReq {
  userId: number;
  rol: number;
}

interface DatosAgente {
  idClienteCot?: number | null;
  nomClienteCot?: string;
  contactoCot?: string | null;
  telefonoContactoCot?: string | null;
  correoContactoCot?: string | null;
}

@Injectable()
export class CotizacionesService {

  private readonly logger = new Logger(CotizacionesService.name);

  constructor(
    @InjectRepository(Cotizaciones) private cotizacionRepository: Repository<Cotizaciones>,
    @InjectRepository(AgentesCotizacion) private agenteRepository: Repository<AgentesCotizacion>,
    private readonly mailService: SendMailService,
    private readonly generarPdfService: PdfCotizacionService,
    readonly bitacoraService: BitacoraService,
  ){}

  //AMBITO DE LOS AGENTES: 0 PARA EL PERSONAL INTERNO; EL CLIENTE BASE (idEmpresaU) PARA EL PERFIL 3
  private async getAmbito(usuario: UsuarioReq): Promise<number> {
    if (Number(usuario.rol) !== PERFIL_PERSONAL_CLIENTE) return 0;

    const [usuarioFound] = await this.cotizacionRepository.query(
      'SELECT idEmpresaU FROM usuarios WHERE idUsuario = ? AND idEstatusU = 1',
      [usuario.userId],
    );

    if (!usuarioFound?.idEmpresaU) {
      throw new ForbiddenException('Tu usuario no tiene un cliente asignado');
    }

    return Number(usuarioFound.idEmpresaU);
  }

  //CATALOGO PARA EL COMBO "NOMBRE DEL AGENTE ASOCIADO": CLIENTES REGISTRADOS (CON SU CUOTA Y COSTOS DE
  //CONTENEDOR) + AGENTES CAPTURADOS MANUALMENTE, CADA UNO CON SU ULTIMO CONTACTO GUARDADO
  async findAgentes(usuario: UsuarioReq) {
    const ambito = await this.getAmbito(usuario);

    const clientes = await this.cotizacionRepository.query(
      `SELECT c.idCliente, c.nomCliente, c.cuotaAsignadaC,
              c.costoContenedorSecoSafeC, c.costoContenedorRefrigeradoSafeC, c.costoContenedorIsotanqueSafeC,
              a.idAgenteCotizacion, a.contactoAC, a.telefonoAC, a.correoAC
         FROM clientes c
         LEFT JOIN agentes_cotizacion a
                ON a.idClienteAC = c.idCliente AND a.idClienteBaseAC = ? AND a.idEstatusAC = 1
        WHERE c.idEstatusC != 0 ${ambito ? 'AND c.idClienteBaseC = ?' : ''}
        ORDER BY c.nomCliente`,
      ambito ? [ambito, ambito] : [ambito],
    );

    const manuales = await this.agenteRepository.find({
      where: { idClienteBaseAC: ambito, idClienteAC: IsNull(), idEstatusAC: 1 },
      order: { nomAgenteAC: 'ASC' },
    });

    return [
      ...clientes.map((c) => ({
        tipo: 'cliente' as const,
        idCliente: Number(c.idCliente),
        nombre: c.nomCliente,
        contacto: c.contactoAC ?? null,
        telefono: c.telefonoAC ?? null,
        correo: c.correoAC ?? null,
        cuotaAsignada: c.cuotaAsignadaC,
        costoContenedorSeco: c.costoContenedorSecoSafeC,
        costoContenedorRefrigerado: c.costoContenedorRefrigeradoSafeC,
        costoContenedorIsotanque: c.costoContenedorIsotanqueSafeC,
      })),
      ...manuales.map((a) => ({
        tipo: 'agente' as const,
        idCliente: null,
        nombre: a.nomAgenteAC,
        contacto: a.contactoAC,
        telefono: a.telefonoAC,
        correo: a.correoAC,
      })),
    ];
  }

  //SI SE ELIGIO UN CLIENTE REGISTRADO, VALIDA QUE EXISTA Y QUE EL USUARIO TENGA ACCESO A EL.
  //DEVUELVE EL NOMBRE OFICIAL DEL CLIENTE (EL QUE SE GUARDA EN LA COTIZACION)
  private async validarCliente(idCliente: number, ambito: number): Promise<string> {
    const [cliente] = await this.cotizacionRepository.query(
      'SELECT nomCliente, idClienteBaseC FROM clientes WHERE idCliente = ? AND idEstatusC != 0',
      [idCliente],
    );

    if (!cliente || (ambito && Number(cliente.idClienteBaseC) !== ambito)) {
      throw new HttpException('El cliente seleccionado no existe o no tienes acceso a él', HttpStatus.BAD_REQUEST);
    }

    return cliente.nomCliente;
  }

  //CREA O ACTUALIZA EL AGENTE CON EL ULTIMO CONTACTO CAPTURADO. NUNCA TOCA LA TABLA clientes
  private async guardarAgente(datos: DatosAgente, ambito: number, idUsuario: number) {
    const nombre = datos.nomClienteCot?.trim();
    if (!nombre) return;

    const idCliente = datos.idClienteCot ?? null;

    const existente = await this.agenteRepository.findOne({
      where: idCliente
        ? { idClienteBaseAC: ambito, idClienteAC: idCliente }
        : { idClienteBaseAC: ambito, idClienteAC: IsNull(), nomAgenteAC: nombre },
    });

    const agente = existente ?? this.agenteRepository.create({ idClienteBaseAC: ambito, idClienteAC: idCliente });

    agente.nomAgenteAC = nombre;
    agente.contactoAC = datos.contactoCot?.trim() || null;
    agente.telefonoAC = datos.telefonoContactoCot?.trim() || null;
    agente.correoAC = datos.correoContactoCot?.trim() || null;
    agente.idUsuarioAC = idUsuario;
    agente.idEstatusAC = 1;

    await this.agenteRepository.save(agente);
  }

  //GUARDAR EL AGENTE ES UNA AYUDA PARA CAPTURAR MAS RAPIDO: SI FALLA, LA COTIZACION YA QUEDO GUARDADA Y NO SE REVIERTE
  private async guardarAgenteSinBloquear(datos: DatosAgente, ambito: number, idUsuario: number) {
    try {
      await this.guardarAgente(datos, ambito, idUsuario);
    } catch (error) {
      this.logger.error(`No se pudo guardar el agente "${datos.nomClienteCot}"`, error instanceof Error ? error.stack : String(error));
    }
  }

  async create(cotizacion: CreateCotizacionesDto,usuario: UsuarioReq) {

    const idUsuarioReq = usuario.userId;
    const ambito = await this.getAmbito(usuario);

    //SI SE ELIGIO UN CLIENTE REGISTRADO SE VALIDA ANTES DE GUARDAR Y SE USA SU NOMBRE OFICIAL
    if (cotizacion.idClienteCot) {
      cotizacion.nomClienteCot = await this.validarCliente(cotizacion.idClienteCot, ambito);
    } else {
      cotizacion.idClienteCot = null;
    }

    //AGREGAMOS EL ID DEL USUARIO QUE AGREGO
    cotizacion.idUsuarioCot=idUsuarioReq

    //OBTENEMOS EL ULTIMO ID AGREGADO
    const [lastIdCotizacion] = await this.cotizacionRepository.find({
      order: {
        idCotizacion: 'DESC',
      },
      take: 1,
    });

    if(!lastIdCotizacion){
      throw new HttpException('No se pudo obtener la ultima cotizacion', HttpStatus.NOT_FOUND);//codigo 503
    }

    const numFolio = lastIdCotizacion.idCotizacion + 1

    cotizacion.folioCot='COT-'+numFolio.toString().padStart(8, '0')

    const newCotizacion= this.cotizacionRepository.create(cotizacion);
    const cotizacionSave=await this.cotizacionRepository.save(newCotizacion);

    if(!cotizacionSave){
      throw new HttpException('Error al registrar la cotizacion', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'COTIZACIONES',idAccionB:1,idRegistroB:cotizacionSave.idCotizacion}

    await this.bitacoraService.registerBitacora(bitacora);

    await this.guardarAgenteSinBloquear(cotizacion, ambito, idUsuarioReq);

    return cotizacionSave;
  }

  findAll() {
    return this.cotizacionRepository.query(`SELECT idCotizacion,idTipoCotizacionCot,idUsuarioCot,nomUsuario,folioCot,nomClienteCot,mercanciaCot,transporteCot,monedaCot,sumaAseguradaCot,estadoMercanciaCot,sobredimensionadaCot,contactoCot,telefonoContactoCot,correoContactoCot,cuotaSeguroCot,ivaSeguroCot,costoSeguroCot,costoTotalSeguroCot,costoContenedorSecoCot,costoContenedorRefrigeradoCot,costoContenedorIsotanqueCot,calcularContenedorSecoCot,calcularContenedorRefrigeradoCot,calcularContenedorIsotanqueCot,fechaAltaCot,idEstatusCot,isCuotaVisibleCot,idClienteCot FROM cotizaciones LEFT JOIN usuarios ON cotizaciones.idUsuarioCot=usuarios.idUsuario WHERE idEstatusCot!=0 ORDER BY idCotizacion DESC`);
  }

  findAllId(idUsuario: number) {
    return this.cotizacionRepository.query(`SELECT idCotizacion,idTipoCotizacionCot,idUsuarioCot,nomUsuario,folioCot,nomClienteCot,mercanciaCot,transporteCot,monedaCot,sumaAseguradaCot,estadoMercanciaCot,sobredimensionadaCot,contactoCot,telefonoContactoCot,correoContactoCot,cuotaSeguroCot,ivaSeguroCot,costoSeguroCot,costoTotalSeguroCot,costoContenedorSecoCot,costoContenedorRefrigeradoCot,costoContenedorIsotanqueCot,calcularContenedorSecoCot,calcularContenedorRefrigeradoCot,calcularContenedorIsotanqueCot,fechaAltaCot,idEstatusCot,isCuotaVisibleCot,idClienteCot FROM cotizaciones LEFT JOIN usuarios ON cotizaciones.idUsuarioCot=usuarios.idUsuario WHERE idEstatusCot!=0 AND idUsuarioCot=${idUsuario} ORDER BY idCotizacion DESC`);
  }

  findAllActivasMercancia() {
    return this.cotizacionRepository.query(`SELECT idCotizacion,idTipoCotizacionCot,idUsuarioCot,nomUsuario,folioCot,nomClienteCot,mercanciaCot,transporteCot,monedaCot,sumaAseguradaCot,estadoMercanciaCot,sobredimensionadaCot,contactoCot,telefonoContactoCot,correoContactoCot,cuotaSeguroCot,ivaSeguroCot,costoSeguroCot,costoTotalSeguroCot,costoContenedorSecoCot,costoContenedorRefrigeradoCot,costoContenedorIsotanqueCot,calcularContenedorSecoCot,calcularContenedorRefrigeradoCot,calcularContenedorIsotanqueCot,fechaAltaCot,idEstatusCot,isCuotaVisibleCot,idClienteCot FROM cotizaciones LEFT JOIN usuarios ON cotizaciones.idUsuarioCot=usuarios.idUsuario WHERE idEstatusCot!=0 AND idEstatusCot!=3 AND (idTipoCotizacionCot=1 OR idTipoCotizacionCot=3) ORDER BY idCotizacion DESC`);
  }

  findAllActivasContenedor() {
    return this.cotizacionRepository.query(`SELECT idCotizacion,idTipoCotizacionCot,idUsuarioCot,nomUsuario,folioCot,nomClienteCot,mercanciaCot,transporteCot,monedaCot,sumaAseguradaCot,estadoMercanciaCot,sobredimensionadaCot,contactoCot,telefonoContactoCot,correoContactoCot,cuotaSeguroCot,ivaSeguroCot,costoSeguroCot,costoTotalSeguroCot,costoContenedorSecoCot,costoContenedorRefrigeradoCot,costoContenedorIsotanqueCot,calcularContenedorSecoCot,calcularContenedorRefrigeradoCot,calcularContenedorIsotanqueCot,fechaAltaCot,idEstatusCot,isCuotaVisibleCot,idClienteCot FROM cotizaciones LEFT JOIN usuarios ON cotizaciones.idUsuarioCot=usuarios.idUsuario WHERE idEstatusCot!=0 AND idEstatusCot!=3 AND (idTipoCotizacionCot=2 OR idTipoCotizacionCot=3) ORDER BY idCotizacion DESC`);
  }

  async findOneName(idCotizacion: number) {
    const cotizacionFound = await this.cotizacionRepository.query(`SELECT idCotizacion,idTipoCotizacionCot,idUsuarioCot,nomUsuario,folioCot,nomClienteCot,mercanciaCot,transporteCot,monedaCot,sumaAseguradaCot,estadoMercanciaCot,sobredimensionadaCot,contactoCot,telefonoContactoCot,correoContactoCot,cuotaSeguroCot,ivaSeguroCot,costoSeguroCot,costoTotalSeguroCot,costoContenedorSecoCot,costoContenedorRefrigeradoCot,costoContenedorIsotanqueCot,calcularContenedorSecoCot,calcularContenedorRefrigeradoCot,calcularContenedorIsotanqueCot,fechaAltaCot,idEstatusCot,isCuotaVisibleCot,idClienteCot FROM cotizaciones LEFT JOIN usuarios ON cotizaciones.idUsuarioCot=usuarios.idUsuario WHERE idCotizacion=${idCotizacion}`);

    const cotizacion = cotizacionFound[0];

    return cotizacion
  }

  async sendMail(idCotizacion: number,idUsuarioReq) {

    const cotizacion = await this.findOneName(idCotizacion);

    //CARGA
    let pdfBuffer
    if(cotizacion.idTipoCotizacionCot==1){

      //GENERAMOS EL PDF
      pdfBuffer = await this.generarPdfService.generarPdfCotizacionCarga(
        cotizacion
      );

    //CONTENEDOR
    }else if(cotizacion.idTipoCotizacionCot==2){

      //GENERAMOS EL PDF
      pdfBuffer = await this.generarPdfService.generarPdfCotizacionContenedor(
        cotizacion
      );

    //INTEGRAL
    }else if(cotizacion.idTipoCotizacionCot==3){

      //GENERAMOS EL PDF
      pdfBuffer = await this.generarPdfService.generarPdfCotizacionCompleta(
        cotizacion
      );

    }
    
    if(!pdfBuffer){
      throw new HttpException('No se genero el archivo', HttpStatus.NOT_FOUND);//codigo 404
    }

    //ENVIAMOS EL CORREO
    await this.mailService.sendCotizacionMail(
      cotizacion.correoContactoCot,
      pdfBuffer,
      cotizacion.folioCot
    );

    const cotizacionSave= await this.cotizacionRepository.update(
        { idCotizacion: cotizacion.idCotizacion }, // Criterio: donde el ID esté en la lista userIds
        { idEstatusCot: 2} // Valores a actualizar
    );

    if(!cotizacionSave){
      throw new HttpException('Error al editar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    return await this.findOneName(idCotizacion);
    
  }

  async downloadPdf(idCotizacion: number) {

    const cotizacion = await this.findOneName(idCotizacion);

    //CARGA
    let pdfBuffer
    if(cotizacion.idTipoCotizacionCot==1){

      //GENERAMOS EL PDF
      pdfBuffer = await this.generarPdfService.generarPdfCotizacionCarga(
        cotizacion
      );

    //CONTENEDOR
    }else if(cotizacion.idTipoCotizacionCot==2){

      //GENERAMOS EL PDF
      pdfBuffer = await this.generarPdfService.generarPdfCotizacionContenedor(
        cotizacion
      );

    //COMPLETA
    }else if(cotizacion.idTipoCotizacionCot==3){

      //GENERAMOS EL PDF
      pdfBuffer = await this.generarPdfService.generarPdfCotizacionCompleta(
        cotizacion
      );

    }

    if(!pdfBuffer){
      throw new HttpException('No se genero el archivo', HttpStatus.NOT_FOUND);//codigo 404
    }

    return pdfBuffer;
    
  }

  async update(id: number, cotizacion: UpdateCotizacionesDto,usuario: UsuarioReq) {
    const idUsuarioReq = usuario.userId;

    const cotizacionFound=await this.cotizacionRepository.findOne({
      where:{
        idCotizacion:id
      }
    });

    if(!cotizacionFound){
      throw new HttpException('La cotizacion no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const ambito = await this.getAmbito(usuario);

    //SI SE ELIGIO OTRO CLIENTE REGISTRADO SE VALIDA Y SE USA SU NOMBRE OFICIAL; SI SE ENVIO NULL SE QUITA LA LIGA.
    //SI ES EL MISMO DE ANTES NO SE REVALIDA, ASI SE PUEDE EDITAR AUNQUE ESE CLIENTE YA SE HAYA DADO DE BAJA
    if (cotizacion.idClienteCot && cotizacion.idClienteCot !== cotizacionFound.idClienteCot) {
      cotizacion.nomClienteCot = await this.validarCliente(cotizacion.idClienteCot, ambito);
    }

    const cotizacionUpdate=Object.assign(cotizacionFound,cotizacion);
    const cotizacionSave= await this.cotizacionRepository.save(cotizacionUpdate);

    if(!cotizacionSave){
      throw new HttpException('Error al actualizar la cotizacion', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'COTIZACIONES',idAccionB:2,idRegistroB:id}
    this.bitacoraService.registerBitacora(bitacora);

    await this.guardarAgenteSinBloquear(cotizacionSave, ambito, idUsuarioReq);

    return cotizacionSave;
  }

  async remove(id: number,idUsuarioReq) {
    const cotizacionFound=await this.cotizacionRepository.findOne({
      where:{
        idCotizacion:id
      }
    });

    if(!cotizacionFound){
      throw new HttpException('La cotizacion no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const cotizacionSave= await this.cotizacionRepository.query(`UPDATE cotizaciones SET idEstatusCot=0 WHERE idCotizacion=${id}`);

    if(!cotizacionSave){
      throw new HttpException('Error al eliminar la cotizacion', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'COTIZACIONES',idAccionB:5,idRegistroB:id}

    return this.bitacoraService.registerBitacora(bitacora);
  }
  
}
