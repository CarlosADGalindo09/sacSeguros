import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateSegurosDto } from './dto/create-seguros.dto';
import { UpdateSegurosDto } from './dto/update-seguros.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Seguros } from './entities/seguros.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { RegisterBitacoraSeguroDto } from './dto/register-bitacora-seguro.dto';
import { ContenedorMercancia } from 'src/contenedor-mercancia/entities/contenedor-mercancia.entity';
import { CajaMercancia } from 'src/caja-mercancia/entities/caja-mercancia.entity';
import { Asegurados } from 'src/asegurados/entities/asegurados.entity';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { Mercancias } from 'src/mercancias/entities/mercancias.entity';
import { Clientes } from 'src/clientes/entities/clientes.entity';
import { CuotasProveedor } from 'src/cuotas-proveedor/entities/cuotas-proveedor.entity';
import { Contenedores } from 'src/contenedores/entities/contenedores.entity';


const fechaActual = new Date();
const anoActual = fechaActual.getFullYear();
let cuotaSeguro:number=0;
let gastoExpedicion:number=0;
let seguroContratado:number=0;
let cuotaClienteSeguro:number=0;

let contenedorUnoFound:any;
let contenedorDosFound:any;

@Injectable()
export class SegurosService {

  constructor(@InjectRepository(Seguros) private segurosRepository:Repository<Seguros>,
        @InjectRepository(ContenedorMercancia) private contenedorSeguroMerRepository:Repository<ContenedorMercancia>,
        @InjectRepository(Contenedores) private contenedorRepository:Repository<Contenedores>,
        @InjectRepository(CajaMercancia) private cajaSeguroMerRepository:Repository<CajaMercancia>,
        @InjectRepository(Asegurados) private aseguradoMerRepository:Repository<Asegurados>,
        @InjectRepository(Usuarios) private usuarioRepository:Repository<Usuarios>,
        @InjectRepository(Mercancias) private mercanciaRepository:Repository<Mercancias>,
        @InjectRepository(Clientes) private clienteRepository:Repository<Clientes>,
        @InjectRepository(CuotasProveedor) private cuotaProveedorRepository:Repository<CuotasProveedor>,
        @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}
        
  async create(seguro: CreateSegurosDto,idUsuarioReq:number) {
    seguro.idUsuarioSeg=idUsuarioReq;

    const usuarioFound=await this.usuarioRepository.findOneBy({idUsuario:idUsuarioReq});

    if(usuarioFound?.idPerfilU===3){
      seguro.idClienteBaseSeg=usuarioFound?.idEmpresaU || 0;
    }

    const aseguradoFound = await this.aseguradoMerRepository.findOneBy({defaultA:true});

    seguro.idAseguradoSeg=aseguradoFound?.idAsegurado || 0;

    //VAMOS A VER QUE TIPO DE SEGURO SE LE VA A ASIGNAR DEPENDIENDO DE LOS DATOS CAPTURADOS
    
    //OBTENEMOS LOS DATOS DEL CLIENTE
    const clienteFound=await this.clienteRepository.findOneBy({idCliente:seguro.idClienteSeg});
    //OBTENEMOS LAS CUOTAS DEL PROVEEDOR
    const cuotaProveedorFound=await this.cuotaProveedorRepository.findOneBy({idCuotaProveedor:1});

    //SOLICITUD DE CARGA
    if(seguro.idTipoSeguroSeg==1){

      //OBTENEMOS LOS DATOS DE LA MERCANCIA
      const mercanciaFound=await this.mercanciaRepository.findOneBy({idMercancia:seguro.idMercanciaSeg});

      //MERCANCIA EXCLUIDA
      if(mercanciaFound?.excluidoM===true){

        seguro.seguroContratadoSeg=0;
        seguro.cuotaAsignadaProvSeg=0;
        seguro.gastoExpedicionProvSeg=0;
        seguro.primaNetaMercanciaProvSeg=0;
        seguro.cuotaAsignadaSecoProvSeg=0;
        seguro.cuotaAsignadaRefrigeradoProvSeg=0;
        seguro.gastoExpedicionContenedorProvSeg=0;
        seguro.costoContenedorUnoProvSeg=0;
        seguro.costoContenedorDosProvSeg=0;
        seguro.costoPrimaNetaAgenteProvSeg=0;
        seguro.costoPrimaTotalProvSeg=0;
        seguro.costoContenedorUnoClienteSeg=0;
        seguro.costoContenedorDosClienteSeg=0;
        seguro.cuotaAsignadaClienteSeg=0;
        seguro.costoPrimaCobradaClienteSeg=0;

      //MERCANCIA SI SE PUEDE ASEGURAR
      }else{

        //VERIFICAMOS SI ES BASICA O TODO RIESGO
        //BASICA
        if(seguro.seguroContratadoSeg===1){

          cuotaSeguro=cuotaProveedorFound?.cuotaBasicaNormalProvCP || 0;
          gastoExpedicion=cuotaProveedorFound?.cuotaExpedicionNormalProvCP || 0;
          seguroContratado=1;
          cuotaClienteSeguro=clienteFound?.cuotaBasicaNormalC || 0;

          //CARGA SOBREDIMENSIONADA O VEHICULO EDAD MAYOR O TIPO DE MERCANCIA: MEDICAMENTOS O RECICLAJE
          if(seguro.cargaSobreDimencionadaSeg==1 || Number(seguro.modeloSeg)<anoActual-29 || mercanciaFound?.idTipoMercanciaM===12 || mercanciaFound?.idTipoMercanciaM===25){

            if(cuotaSeguro<(cuotaProveedorFound?.cuotaBasicaVariosProvCP || 0)){
              cuotaSeguro=cuotaProveedorFound?.cuotaBasicaVariosProvCP || 0;
              gastoExpedicion=cuotaProveedorFound?.cuotaExpedicionVariosProvCP || 0;
              seguroContratado=2;
              cuotaClienteSeguro=clienteFound?.cuotaBasicaVariosC || 0;
              
            }
            
          }

          //TIPO DE MERCANCIA: MOTOS
          if(mercanciaFound?.idTipoMercanciaM===24){

            if(cuotaSeguro<(cuotaProveedorFound?.cuotaBasicaMotoProvCP || 0)){
              cuotaSeguro=cuotaProveedorFound?.cuotaBasicaMotoProvCP || 0;
              gastoExpedicion=cuotaProveedorFound?.cuotaExpedicionMotoProvCP || 0;
              seguroContratado=3;
              cuotaClienteSeguro=clienteFound?.cuotaBasicaMotoC || 0;
            }

          }

          //TIPO DE MERCANCIA: VIDRIO
          if(mercanciaFound?.idTipoMercanciaM===23){

            if(cuotaSeguro<(cuotaProveedorFound?.cuotaBasicaVidrioProvCP || 0)){
              cuotaSeguro=cuotaProveedorFound?.cuotaBasicaVidrioProvCP || 0;
              gastoExpedicion=cuotaProveedorFound?.cuotaExpedicionVidrioProvCP || 0;
              seguroContratado=4;
              cuotaClienteSeguro=clienteFound?.cuotaBasicaVidrioC || 0;
            }

          }

          //TIPO DE MERCANCIA: MINERALES
          if(mercanciaFound?.idTipoMercanciaM===14){

            if(cuotaSeguro<(cuotaProveedorFound?.cuotaBasicaMineralesProvCP || 0)){
              cuotaSeguro=cuotaProveedorFound?.cuotaBasicaMineralesProvCP || 0;
              gastoExpedicion=cuotaProveedorFound?.cuotaExpedicionMineralesProvCP || 0;
              seguroContratado=5;
              cuotaClienteSeguro=clienteFound?.cuotaBasicaMineralesC || 0;
            }

          }

        //TODO RIESGO
        }else if(seguro.seguroContratadoSeg===2){

          cuotaSeguro=cuotaProveedorFound?.cuotaTodoRiesgoNormalProvCP || 0;
          gastoExpedicion=cuotaProveedorFound?.cuotaExpedicionNormalProvCP || 0;
          seguroContratado=6;
          cuotaClienteSeguro=clienteFound?.cuotaTodoRiesgoNormalC || 0;

          //CARGA SOBREDIMENSIONADA O VEHICULO EDAD MAYOR O TIPO DE MERCANCIA: MEDICAMENTOS O RECICLAJE
          if(seguro.cargaSobreDimencionadaSeg==1 || Number(seguro.modeloSeg)<anoActual-29 || mercanciaFound?.idTipoMercanciaM===12 || mercanciaFound?.idTipoMercanciaM===25){

            if(cuotaSeguro<(cuotaProveedorFound?.cuotaTodoRiesgoVariosProvCP || 0)){
              cuotaSeguro=cuotaProveedorFound?.cuotaTodoRiesgoVariosProvCP || 0;
              gastoExpedicion=cuotaProveedorFound?.cuotaExpedicionVariosProvCP || 0;
              seguroContratado=7;
              cuotaClienteSeguro=clienteFound?.cuotaTodoRiesgoNormalC || 0;
            }
            
          }

          //TIPO DE MERCANCIA: MOTOS
          if(mercanciaFound?.idTipoMercanciaM===24){

            if(cuotaSeguro<(cuotaProveedorFound?.cuotaTodoRiesgoMotoProvCP || 0)){
              cuotaSeguro=cuotaProveedorFound?.cuotaTodoRiesgoMotoProvCP || 0;
              gastoExpedicion=cuotaProveedorFound?.cuotaExpedicionMotoProvCP || 0;
              seguroContratado=8;
              cuotaClienteSeguro=clienteFound?.cuotaTodoRiesgoNormalC || 0;
            }

          }

          //TIPO DE MERCANCIA: VIDRIO
          if(mercanciaFound?.idTipoMercanciaM===23){

            if(cuotaSeguro<(cuotaProveedorFound?.cuotaTodoRiesgoVidrioProvCP || 0)){
              cuotaSeguro=cuotaProveedorFound?.cuotaTodoRiesgoVidrioProvCP || 0;
              gastoExpedicion=cuotaProveedorFound?.cuotaExpedicionVidrioProvCP || 0;
              seguroContratado=9;
              cuotaClienteSeguro=clienteFound?.cuotaTodoRiesgoNormalC || 0;
            }

          }

          //TIPO DE MERCANCIA: MINERALES
          if(mercanciaFound?.idTipoMercanciaM===14){

            if(cuotaSeguro<(cuotaProveedorFound?.cuotaTodoRiesgoMineralesProvCP || 0)){
              cuotaSeguro=cuotaProveedorFound?.cuotaTodoRiesgoMineralesProvCP || 0;
              gastoExpedicion=cuotaProveedorFound?.cuotaExpedicionMineralesProvCP || 0;
              seguroContratado=10;
              cuotaClienteSeguro=clienteFound?.cuotaTodoRiesgoNormalC || 0;
            }

          }

        }

        seguro.seguroContratadoSeg=seguroContratado;
        seguro.cuotaAsignadaProvSeg=cuotaSeguro;
        seguro.gastoExpedicionProvSeg=gastoExpedicion;
        seguro.cuotaAsignadaClienteSeg=cuotaClienteSeguro;

        //VERIFICAMOS SI SE ASEGURO EL CONTENEDOR
        //NO ASEGURADO
        if(seguro.aseguraContenedorSeg===2){

        //ASEGURADO
        }else{

          //OBTENEMOS LOS DATOS DEL CONTENEDOR
          const contenedoresFound=await this.contenedorSeguroMerRepository.find({where:{idUsuarioCSM:idUsuarioReq}});

          if(contenedoresFound.length>1){
            contenedorUnoFound = await this.contenedorRepository.findOneBy({idContenedor:contenedoresFound[0].idContenedorCSM});
            contenedorDosFound = await this.contenedorRepository.findOneBy({idContenedor:contenedoresFound[1].idContenedorCSM});
          }else{
            contenedorUnoFound = await this.contenedorRepository.findOneBy({idContenedor:contenedoresFound[0].idContenedorCSM});
          }

        }


      }

    //SOLICITUD DE CONTENEDOR
    }else if(seguro.idTipoSeguroSeg==2){

    }
    
    const newSeguro= this.segurosRepository.create(seguro);
    const seguroSave=await this.segurosRepository.save(newSeguro);

    if(!seguroSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    if(seguro.idTipoSeguroSeg==1){
      //ACTUALIZAMOS LOS CONTENEDORES CON EL ID DEL SEGURO
      await this.contenedorSeguroMerRepository.update(
        { 
          idSeguroCSM:0,
          idUsuarioCSM:idUsuarioReq
          }, // Criterio: donde el ID esté en la lista userIds
        { idSeguroCSM: seguroSave.idSeguro} // Valores a actualizar
      );

      //ACTUALIZAMOS LAS CAJAS CON EL ID DEL SEGURO
      await this.cajaSeguroMerRepository.update(
        { 
          idSeguroCSM:0,
          idUsuarioCSM:idUsuarioReq
          }, // Criterio: donde el ID esté en la lista userIds
        { idSeguroCSM: seguroSave.idSeguro} // Valores a actualizar
      );
    }
    

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'SEGUROS',idAccionB:1,idRegistroB:seguroSave.idSeguro}
    return this.registerBitacora(bitacora);
  }

  findAll() {
    return this.segurosRepository.query(`SELECT *,nomClienteBase,nomBeneficiario,nomLineaTransporte,nomVehiculo,nomTransporte,nomEmbarque,nomTraslado,nomMercancia,nomEmpaque,nomMoneda,nomCliente,nomFormaPago,nomUsuario,certificadoUnoCS,nomAsegurado,nomContenedor,nomCarretera,p1.nomPais AS nomPaisOrigen,p2.nomPais AS nomPaisOrigenCobertura,p3.nomPais AS nomPaisDestinoCobertura FROM seguros LEFT JOIN cliente_base ON seguros.idClienteBaseSeg=cliente_base.idClienteBase LEFT JOIN beneficiarios ON seguros.idBeneficiarioSeg=beneficiarios.idBeneficiario LEFT JOIN linea_transporte ON seguros.idLineaTransporteSeg=linea_transporte.idLineaTransporte LEFT JOIN vehiculos ON seguros.idVehiculoSeg=vehiculos.idVehiculo LEFT JOIN transportes ON seguros.idTransporteSeg=transportes.idTransporte LEFT JOIN embarques ON seguros.idEmbarqueSeg=embarques.idEmbarque LEFT JOIN traslados ON seguros.idTrasladoSeg=traslados.idTraslado LEFT JOIN mercancias ON seguros.idMercanciaSeg=mercancias.idMercancia LEFT JOIN empaques ON seguros.idEmpaqueSeg=empaques.idEmpaque LEFT JOIN monedas ON seguros.idMonedaSeg=monedas.idMoneda LEFT JOIN clientes ON seguros.idClienteSeg=clientes.idCliente LEFT JOIN forma_pago ON clientes.idFormaPagoC=forma_pago.idFormaPago LEFT JOIN usuarios ON seguros.idUsuarioSeg=usuarios.idUsuario LEFT JOIN certificado_seguro ON seguros.idCertificadoSeg=certificado_seguro.idCertificadoSeguro LEFT JOIN asegurados ON seguros.idAseguradoSeg=asegurados.idAsegurado LEFT JOIN contenedores ON seguros.idContenedorSeg=contenedores.idContenedor LEFT JOIN carreteras ON seguros.medidaSeguridadSeg=carreteras.idCarretera LEFT JOIN paises p1 ON seguros.idPaisOrigenSeg=p1.idPais LEFT JOIN paises p2 ON seguros.idPaisOrigenCoberturaSeg=p2.idPais LEFT JOIN paises p3 ON seguros.idPaisDestinoCoberturaSeg=p3.idPais`);
  }

  findAllMisSeguros(idUSuario:number) {
    return this.segurosRepository.query(`SELECT *,nomClienteBase,nomBeneficiario,nomLineaTransporte,nomVehiculo,nomTransporte,nomEmbarque,nomTraslado,nomMercancia,nomEmpaque,nomMoneda,nomCliente,nomFormaPago,nomUsuario,certificadoUnoCS,nomAsegurado,nomContenedor,nomCarretera,p1.nomPais AS nomPaisOrigen,p2.nomPais AS nomPaisOrigenCobertura,p3.nomPais AS nomPaisDestinoCobertura FROM seguros LEFT JOIN cliente_base ON seguros.idClienteBaseSeg=cliente_base.idClienteBase LEFT JOIN beneficiarios ON seguros.idBeneficiarioSeg=beneficiarios.idBeneficiario LEFT JOIN linea_transporte ON seguros.idLineaTransporteSeg=linea_transporte.idLineaTransporte LEFT JOIN vehiculos ON seguros.idVehiculoSeg=vehiculos.idVehiculo LEFT JOIN transportes ON seguros.idTransporteSeg=transportes.idTransporte LEFT JOIN embarques ON seguros.idEmbarqueSeg=embarques.idEmbarque LEFT JOIN traslados ON seguros.idTrasladoSeg=traslados.idTraslado LEFT JOIN mercancias ON seguros.idMercanciaSeg=mercancias.idMercancia LEFT JOIN empaques ON seguros.idEmpaqueSeg=empaques.idEmpaque LEFT JOIN monedas ON seguros.idMonedaSeg=monedas.idMoneda LEFT JOIN clientes ON seguros.idClienteSeg=clientes.idCliente LEFT JOIN forma_pago ON clientes.idFormaPagoC=forma_pago.idFormaPago LEFT JOIN usuarios ON seguros.idUsuarioSeg=usuarios.idUsuario LEFT JOIN certificado_seguro ON seguros.idCertificadoSeg=certificado_seguro.idCertificadoSeguro LEFT JOIN asegurados ON seguros.idAseguradoSeg=asegurados.idAsegurado LEFT JOIN contenedores ON seguros.idContenedorSeg=contenedores.idContenedor LEFT JOIN carreteras ON seguros.medidaSeguridadSeg=carreteras.idCarretera LEFT JOIN paises p1 ON seguros.idPaisOrigenSeg=p1.idPais LEFT JOIN paises p2 ON seguros.idPaisOrigenCoberturaSeg=p2.idPais LEFT JOIN paises p3 ON seguros.idPaisDestinoCoberturaSeg=p3.idPais WHERE idUsuarioSeg=${idUSuario}`);
  }

  findOne(id: number) {
    return this.segurosRepository.query(`SELECT *,nomClienteBase,nomBeneficiario,nomLineaTransporte,nomVehiculo,nomTransporte,nomEmbarque,nomTraslado,nomMercancia,nomEmpaque,nomMoneda,nomCliente,nomUsuario,certificadoUnoCS,nomAsegurado,p1.nomPais AS nomPaisOrigen,p2.nomPais AS nomPaisOrigenCobertura,p3.nomPais AS nomPaisDestinoCobertura FROM seguros LEFT JOIN cliente_base ON seguros.idClienteBaseSeg=cliente_base.idClienteBase LEFT JOIN beneficiarios ON seguros.idBeneficiarioSeg=beneficiarios.idBeneficiario LEFT JOIN linea_transporte ON seguros.idLineaTransporteSeg=linea_transporte.idLineaTransporte LEFT JOIN vehiculos ON seguros.idVehiculoSeg=vehiculos.idVehiculo LEFT JOIN transportes ON seguros.idTransporteSeg=transportes.idTransporte LEFT JOIN embarques ON seguros.idEmbarqueSeg=embarques.idEmbarque LEFT JOIN traslados ON seguros.idTrasladoSeg=traslados.idTraslado LEFT JOIN mercancias ON seguros.idMercanciaSeg=mercancias.idMercancia LEFT JOIN empaques ON seguros.idEmpaqueSeg=empaques.idEmpaque LEFT JOIN monedas ON seguros.idMonedaSeg=monedas.idMoneda LEFT JOIN clientes ON seguros.idClienteSeg=clientes.idCliente LEFT JOIN usuarios ON seguros.idUsuarioSeg=usuarios.idUsuario LEFT JOIN certificado_seguro ON seguros.idCertificadoSeg=certificado_seguro.idCertificadoSeguro LEFT JOIN asegurados ON seguros.idAseguradoSeg=asegurados.idAsegurado LEFT JOIN paises p1 ON seguros.idPaisOrigenSeg=p1.idPais LEFT JOIN paises p2 ON seguros.idPaisOrigenCoberturaSeg=p2.idPais LEFT JOIN paises p3 ON seguros.idPaisDestinoCoberturaSeg=p3.idPais WHERE idSeguro=${id}`);
  }

  async findOneContenedor(numContenedor: string) {
    const existeContenedorMercancia = await this.contenedorSeguroMerRepository.query(`SELECT fechaAltaSeg from contenedor_mercancia LEFT JOIN seguros ON contenedor_mercancia.idSeguroCSM=seguros.idSeguro WHERE numContenedorCSM='${numContenedor}'`);

    const datoFecha=existeContenedorMercancia[0]?.fechaAltaSeg || null;

    if(datoFecha!==null){
      return datoFecha;
    }

    const existeContenedorContenedor = await this.segurosRepository.findOneBy({numContenedorSeg:numContenedor});

    if(existeContenedorContenedor){
      return existeContenedorContenedor.fechaAltaSeg;
    }

    return false;
  }

  async update(id: number, seguro: UpdateSegurosDto,idUsuarioReq:number) {
    const usuarioFound=await this.usuarioRepository.findOneBy({idUsuario:idUsuarioReq});

    if(usuarioFound?.idPerfilU===3){
      seguro.idClienteBaseSeg=usuarioFound?.idEmpresaU || 0;
    }

    const seguroFound=await this.segurosRepository.findOneBy({idSeguro:id});

    if(!seguroFound){
      throw new HttpException('El seguro no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const seguroUpdate=Object.assign(seguroFound,seguro);
    const seguroSave= await this.segurosRepository.save(seguroUpdate);

    if(!seguroSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'SEGUROS',idAccionB:2,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  async remove(id: number,idUsuarioReq:number) {
    const seguroFound=await this.segurosRepository.findOneBy({idSeguro:id});

    if(!seguroFound){
      throw new HttpException('El seguro no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const seguroDelete= await this.segurosRepository.query(`DELETE FROM seguros WHERE idSeguro=${id}`);

    if(!seguroDelete){
      throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    //MERCANCIAS
    if(seguroFound.idTipoSeguroSeg==1){

      const contenedorSeguroMerFound=await this.contenedorSeguroMerRepository.find({
        where:{idSeguroCSM:id}
      });

      if(contenedorSeguroMerFound){
        const contenedorSeguroMerDelete= await this.contenedorSeguroMerRepository.query(`DELETE FROM contenedor_seguro_mer WHERE idSeguroCSM=${id}`);

        if(!contenedorSeguroMerDelete){
          throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
        }
      }

      const cajaSeguroMerFound=await this.cajaSeguroMerRepository.find({
        where:{idSeguroCSM:id}
      });

      if(cajaSeguroMerFound){
        const cajaSeguroMerDelete= await this.cajaSeguroMerRepository.query(`DELETE FROM caja_seguro_mer WHERE idSeguroCSM=${id}`);

        if(!cajaSeguroMerDelete){
          throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
        }
      }
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'seguroES',idAccionB:5,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  async removeContenedoresCajas(idUsuarioReq:number) {

    await this.contenedorSeguroMerRepository.query(`DELETE FROM contenedor_mercancia WHERE idUsuarioCSM=${idUsuarioReq}`);

    await this.cajaSeguroMerRepository.query(`DELETE FROM caja_mercancia WHERE idUsuarioCSM=${idUsuarioReq}`);

  }

  //REGISTRAR EN BITACORA
  registerBitacora(bitacora:RegisterBitacoraSeguroDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    return this.bitacoraRepository.save(newBitacora);
  }
}
