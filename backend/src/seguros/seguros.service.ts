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
import { ContenedorContenedor } from 'src/contenedor-contenedor/entities/contenedor-contenedor.entity';
import { Asegurados } from 'src/asegurados/entities/asegurados.entity';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';

@Injectable()
export class SegurosService {

  constructor(@InjectRepository(Seguros) private segurosRepository:Repository<Seguros>,
        @InjectRepository(ContenedorMercancia) private contenedorSeguroMerRepository:Repository<ContenedorMercancia>,
        @InjectRepository(CajaMercancia) private cajaSeguroMerRepository:Repository<CajaMercancia>,@InjectRepository(ContenedorContenedor) private contenedorSeguroConRepository:Repository<ContenedorContenedor>,
        @InjectRepository(Asegurados) private aseguradoMerRepository:Repository<Asegurados>,
        @InjectRepository(Usuarios) private usuarioRepository:Repository<Usuarios>,
        @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}
        
  async create(seguro: CreateSegurosDto,idUsuarioReq:number) {
    seguro.idUsuarioSeg=idUsuarioReq;

    const usuarioFound=await this.usuarioRepository.findOneBy({idUsuario:idUsuarioReq});

    if(usuarioFound?.idPerfilU===3){
      seguro.idClienteBaseSeg=usuarioFound?.idEmpresaU || 0;
    }

    const aseguradoFound = await this.aseguradoMerRepository.findOneBy({defaultA:true});

    seguro.idAseguradoSeg=aseguradoFound?.idAsegurado || 0;

    const newSeguro= this.segurosRepository.create(seguro);
    const seguroSave=await this.segurosRepository.save(newSeguro);

    if(!seguroSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'SEGUROS',idAccionB:1,idRegistroB:seguroSave.idSeguro}
    return this.registerBitacora(bitacora);
  }

  findAll() {
    return this.segurosRepository.query(`SELECT *,nomClienteBase,nomBeneficiario,nomLineaTransporte,nomVehiculo,nomTransporte,nomEmbarque,nomTraslado,nomMercancia,nomEmpaque,nomMoneda,nomCliente,nomFormaPago,nomUsuario,certificadoUnoCS,nomAsegurado,nomContenedor,nomCarretera FROM seguros LEFT JOIN cliente_base ON seguros.idClienteBaseSeg=cliente_base.idClienteBase LEFT JOIN beneficiarios ON seguros.idBeneficiarioSeg=beneficiarios.idBeneficiario LEFT JOIN linea_transporte ON seguros.idLineaTransporteSeg=linea_transporte.idLineaTransporte LEFT JOIN vehiculos ON seguros.idVehiculoSeg=vehiculos.idVehiculo LEFT JOIN transportes ON seguros.idTransporteSeg=transportes.idTransporte LEFT JOIN embarques ON seguros.idEmbarqueSeg=embarques.idEmbarque LEFT JOIN traslados ON seguros.idTrasladoSeg=traslados.idTraslado LEFT JOIN mercancias ON seguros.idMercanciaSeg=mercancias.idMercancia LEFT JOIN empaques ON seguros.idEmpaqueSeg=empaques.idEmpaque LEFT JOIN monedas ON seguros.idMonedaSeg=monedas.idMoneda LEFT JOIN clientes ON seguros.idClienteSeg=clientes.idCliente LEFT JOIN forma_pago ON clientes.idFormaPagoC=forma_pago.idFormaPago LEFT JOIN usuarios ON seguros.idUsuarioSeg=usuarios.idUsuario LEFT JOIN certificado_seguro ON seguros.idCertificadoSeg=certificado_seguro.idCertificadoSeguro LEFT JOIN asegurados ON seguros.idAseguradoSeg=asegurados.idAsegurado LEFT JOIN contenedores ON seguros.idContenedorSeg=contenedores.idContenedor LEFT JOIN carreteras ON seguros.medidaSeguridadSeg=carreteras.idCarretera`);
  }

  findAllMisSeguros(idUSuario:number) {
    return this.segurosRepository.query(`SELECT *,nomClienteBase,nomBeneficiario,nomLineaTransporte,nomVehiculo,nomTransporte,nomEmbarque,nomTraslado,nomMercancia,nomEmpaque,nomMoneda,nomCliente,nomFormaPago,nomUsuario,certificadoUnoCS,nomAsegurado,nomContenedor,nomCarretera FROM seguros LEFT JOIN cliente_base ON seguros.idClienteBaseSeg=cliente_base.idClienteBase LEFT JOIN beneficiarios ON seguros.idBeneficiarioSeg=beneficiarios.idBeneficiario LEFT JOIN linea_transporte ON seguros.idLineaTransporteSeg=linea_transporte.idLineaTransporte LEFT JOIN vehiculos ON seguros.idVehiculoSeg=vehiculos.idVehiculo LEFT JOIN transportes ON seguros.idTransporteSeg=transportes.idTransporte LEFT JOIN embarques ON seguros.idEmbarqueSeg=embarques.idEmbarque LEFT JOIN traslados ON seguros.idTrasladoSeg=traslados.idTraslado LEFT JOIN mercancias ON seguros.idMercanciaSeg=mercancias.idMercancia LEFT JOIN empaques ON seguros.idEmpaqueSeg=empaques.idEmpaque LEFT JOIN monedas ON seguros.idMonedaSeg=monedas.idMoneda LEFT JOIN clientes ON seguros.idClienteSeg=clientes.idCliente LEFT JOIN forma_pago ON clientes.idFormaPagoC=forma_pago.idFormaPago LEFT JOIN usuarios ON seguros.idUsuarioSeg=usuarios.idUsuario LEFT JOIN certificado_seguro ON seguros.idCertificadoSeg=certificado_seguro.idCertificadoSeguro LEFT JOIN asegurados ON seguros.idAseguradoSeg=asegurados.idAsegurado LEFT JOIN contenedores ON seguros.idContenedorSeg=contenedores.idContenedor LEFT JOIN carreteras ON seguros.medidaSeguridadSeg=carreteras.idCarretera WHERE idUsuarioSeg=${idUSuario}`);
  }

  findOne(id: number) {
    return this.segurosRepository.query(`SELECT *,nomClienteBase,nomBeneficiario,nomLineaTransporte,nomVehiculo,nomTransporte,nomEmbarque,nomTraslado,nomMercancia,nomEmpaque,nomMoneda,nomCliente,nomUsuario,certificadoUnoCS,nomAsegurado FROM seguros LEFT JOIN cliente_base ON seguros.idClienteBaseSeg=cliente_base.idClienteBase LEFT JOIN beneficiarios ON seguros.idBeneficiarioSeg=beneficiarios.idBeneficiario LEFT JOIN linea_transporte ON seguros.idLineaTransporteSeg=linea_transporte.idLineaTransporte LEFT JOIN vehiculos ON seguros.idVehiculoSeg=vehiculos.idVehiculo LEFT JOIN transportes ON seguros.idTransporteSeg=transportes.idTransporte LEFT JOIN embarques ON seguros.idEmbarqueSeg=embarques.idEmbarque LEFT JOIN traslados ON seguros.idTrasladoSeg=traslados.idTraslado LEFT JOIN mercancias ON seguros.idMercanciaSeg=mercancias.idMercancia LEFT JOIN empaques ON seguros.idEmpaqueSeg=empaques.idEmpaque LEFT JOIN monedas ON seguros.idMonedaSeg=monedas.idMoneda LEFT JOIN clientes ON seguros.idClienteSeg=clientes.idCliente LEFT JOIN usuarios ON seguros.idUsuarioSeg=usuarios.idUsuario LEFT JOIN certificado_seguro ON seguros.idCertificadoSeg=certificado_seguro.idCertificadoSeguro LEFT JOIN asegurados ON seguros.idAseguradoSeg=asegurados.idAsegurado WHERE idSeguro=${id}`);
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

    //CONTENEDORES
    } else if(seguroFound.idTipoSeguroSeg==2){

      const contenedorSeguroConFound=await this.contenedorSeguroConRepository.find({
        where:{idSeguroCSC:id}
      });

      if(contenedorSeguroConFound){
        const contenedorSeguroConDelete= await this.contenedorSeguroConRepository.query(`DELETE FROM contenedor_seguroCon WHERE idSeguroCSC=${id}`);

        if(!contenedorSeguroConDelete){
          throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
        }
      }

    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'seguroES',idAccionB:5,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  //REGISTRAR EN BITACORA
  registerBitacora(bitacora:RegisterBitacoraSeguroDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    return this.bitacoraRepository.save(newBitacora);
  }
}
