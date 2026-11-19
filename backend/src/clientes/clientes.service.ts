import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateClientesDto } from './dto/create-clientes.dto';
import { UpdateClientesDto } from './dto/update-clientes.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { Clientes } from './entities/clientes.entity';
import { DomicilioCliente } from 'src/domicilio-cliente/entities/domicilio-cliente.entity';
import { CreateDomicilioClienteDto } from 'src/domicilio-cliente/dto/create-domicilio-cliente.dto';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { BitacoraService } from 'src/bitacora/bitacora.service';

@Injectable()
export class ClientesService {

  constructor(
    @InjectRepository(Clientes) private clientesRepository:Repository<Clientes>,
    @InjectRepository(DomicilioCliente) private domicilioClienteRepository:Repository<DomicilioCliente>,
    @InjectRepository(Usuarios) private usuarioRepository:Repository<Usuarios>,
    private readonly bitacoraService: BitacoraService,
  ){}

  async create(clientes: CreateClientesDto,idUsuarioReq:number) {
    const usuarioFound=await this.usuarioRepository.findOneBy({idUsuario:idUsuarioReq});

    if(!usuarioFound){
      throw new HttpException('El usuario no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    if(usuarioFound.idPerfilU===3){
      clientes.idClienteBaseC=usuarioFound.idEmpresaU;
    }

    const rfcExist= await this.clientesRepository.findOne({
      where:{
        rfcC:clientes.rfcC,
        idEstatusC:1
      }
    });

    if(rfcExist){
      throw new HttpException('El RFC ya existe', HttpStatus.CONFLICT);//codigo 404
    }

    const newCliente= this.clientesRepository.create(clientes);
    const clienteSave=await this.clientesRepository.save(newCliente);

    if(!clienteSave){
      throw new HttpException('Error al registrar el cliente', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const domicilioCliente:CreateDomicilioClienteDto={idClienteDC:clienteSave.idCliente,codigoPostalDC:clientes.codigoPostalC,idPaisDC:clientes.idPaisC,idEstadoDC:clientes.idEstadoC,municipioDC:clientes.municipioC,coloniaDC:clientes.coloniaC,calleDC:clientes.calleC,numExteriorDC:clientes.numExteriorC,numInteriorDC:clientes.numInteriorC,diasVencimientoDC:clientes.diasVencimientoC,isDefaultDC:true}

    const newDomicilioCliente= this.domicilioClienteRepository.create(domicilioCliente);
    const domicilioClienteSave=await this.domicilioClienteRepository.save(newDomicilioCliente);

    if(!domicilioClienteSave){
      throw new HttpException('Error al registrar el domicilio del cliente', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'CLIENTES',idAccionB:1,idRegistroB:clienteSave.idCliente}
    return this.bitacoraService.registerBitacora(bitacora);
  }

  findAll() {
    return this.clientesRepository.query('SELECT idCliente,idClienteBaseC,nomClienteBase,nomCliente,rfcC,idRegimenFiscalC,nomRegimenFiscal,idFormaPagoC,nomFormaPago,correoC,codigoPostalC,idPaisC,nomPais,idEstadoC,nomEstado,municipioC,coloniaC,calleC,numExteriorC,numInteriorC,diasVencimientoC,cuotaAsignadaC,cuotaContenedorUnoC,cuotaContenedorDosC,isDefaultC,costoContenedorSecoSafeC,costoContenedorRefrigeradoSafeC,costoContenedorIsotanqueSafeC,costoMinimoSafelinkC,idEstatusC,idUsuarioC FROM clientes INNER JOIN cliente_base ON clientes.idClienteBaseC=cliente_base.idClienteBase INNER JOIN regimen_fiscal ON clientes.idRegimenFiscalC=regimen_fiscal.idRegimenFiscal INNER JOIN forma_pago ON clientes.idFormaPagoC=forma_pago.idFormaPago INNER JOIN paises ON clientes.idPaisC=paises.idPais INNER JOIN estados ON clientes.idEstadoC=estados.idEstado WHERE idEstatusC!=0');
  }

  async findAllId(idUsuario: number) {
    const usuarioFound=await this.usuarioRepository.findOneBy({idUsuario:idUsuario});

    if(!usuarioFound){
      throw new HttpException('El usuario no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    return this.clientesRepository.query(`SELECT idCliente,idClienteBaseC,nomClienteBase,nomCliente,rfcC,idRegimenFiscalC,nomRegimenFiscal,idFormaPagoC,nomFormaPago,correoC,codigoPostalC,idPaisC,nomPais,idEstadoC,nomEstado,municipioC,coloniaC,calleC,numExteriorC,numInteriorC,diasVencimientoC,cuotaAsignadaC,cuotaContenedorUnoC,cuotaContenedorDosC,isDefaultC,costoContenedorSecoSafeC,costoContenedorRefrigeradoSafeC,costoContenedorIsotanqueSafeC,costoMinimoSafelinkC,idEstatusC,idUsuarioC FROM clientes INNER JOIN cliente_base ON clientes.idClienteBaseC=cliente_base.idClienteBase INNER JOIN regimen_fiscal ON clientes.idRegimenFiscalC=regimen_fiscal.idRegimenFiscal INNER JOIN forma_pago ON clientes.idFormaPagoC=forma_pago.idFormaPago INNER JOIN paises ON clientes.idPaisC=paises.idPais INNER JOIN estados ON clientes.idEstadoC=estados.idEstado WHERE idEstatusC!=0 AND idClienteBaseC=${usuarioFound.idEmpresaU}`);
  }

  async findAllIdSeguros(idClienteBase: number) {
    return this.clientesRepository.query(`SELECT idCliente,idClienteBaseC,nomClienteBase,nomCliente,rfcC,idRegimenFiscalC,nomRegimenFiscal,idFormaPagoC,nomFormaPago,correoC,codigoPostalC,idPaisC,nomPais,idEstadoC,nomEstado,municipioC,coloniaC,calleC,numExteriorC,numInteriorC,diasVencimientoC,cuotaAsignadaC,cuotaContenedorUnoC,cuotaContenedorDosC,isDefaultC,costoContenedorSecoSafeC,costoContenedorRefrigeradoSafeC,costoContenedorIsotanqueSafeC,costoMinimoSafelinkC,idEstatusC,idUsuarioC FROM clientes INNER JOIN cliente_base ON clientes.idClienteBaseC=cliente_base.idClienteBase INNER JOIN regimen_fiscal ON clientes.idRegimenFiscalC=regimen_fiscal.idRegimenFiscal INNER JOIN forma_pago ON clientes.idFormaPagoC=forma_pago.idFormaPago INNER JOIN paises ON clientes.idPaisC=paises.idPais INNER JOIN estados ON clientes.idEstadoC=estados.idEstado WHERE idEstatusC!=0 AND idClienteBaseC=${idClienteBase}`);
  } 

  async findOne(idCliente: number) {
    
    const clienteFound = await this.clientesRepository.query(`SELECT idCliente,idClienteBaseC,nomClienteBase,nomCliente,rfcC,idRegimenFiscalC,nomRegimenFiscal,idFormaPagoC,nomFormaPago,correoC,codigoPostalC,idPaisC,nomPais,idEstadoC,nomEstado,municipioC,coloniaC,calleC,numExteriorC,numInteriorC,diasVencimientoC,cuotaAsignadaC,cuotaContenedorUnoC,cuotaContenedorDosC,isDefaultC,costoContenedorSecoSafeC,costoContenedorRefrigeradoSafeC,costoContenedorIsotanqueSafeC,costoMinimoSafelinkC,
      (SELECT MAX(d.costoMinimoSafelinkD) FROM distribuidor_cliente dc INNER JOIN distribuidores d ON dc.idDistribuidorDC=d.idDistribuidor WHERE dc.idClienteDC=clientes.idCliente AND d.costoMinimoSafelinkD>0) AS costoMinimoDistribuidorC,
      idEstatusC,idUsuarioC FROM clientes INNER JOIN cliente_base ON clientes.idClienteBaseC=cliente_base.idClienteBase INNER JOIN regimen_fiscal ON clientes.idRegimenFiscalC=regimen_fiscal.idRegimenFiscal INNER JOIN forma_pago ON clientes.idFormaPagoC=forma_pago.idFormaPago INNER JOIN paises ON clientes.idPaisC=paises.idPais INNER JOIN estados ON clientes.idEstadoC=estados.idEstado WHERE idCliente=?`, [idCliente]);

    return clienteFound[0];
  }
  
  async update(id: number, clientes: UpdateClientesDto,idUsuarioReq:number) {
    
    const usuarioFound=await this.usuarioRepository.findOneBy({idUsuario:idUsuarioReq});

    if(!usuarioFound){
      throw new HttpException('El usuario no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    if(usuarioFound.idPerfilU===3){
      clientes.idClienteBaseC=usuarioFound.idEmpresaU;
    }
    
    const rfcExist= await this.clientesRepository.findOne({
      where:{
        rfcC:clientes.rfcC,
        idEstatusC:1,
        idCliente: Not(id)
      }
    });

    if(rfcExist){
      throw new HttpException('El RFC ya existe', HttpStatus.CONFLICT);//codigo 404
    }
    
    const clienteFound=await this.clientesRepository.findOne({
      where:{
        idCliente:id,
        idEstatusC:1
      }
    });

    if(!clienteFound){
      throw new HttpException('El cliente no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const clienteUpdate=Object.assign(clienteFound,clientes);
    const clienteSave= await this.clientesRepository.save(clienteUpdate);

    if(!clienteSave){
      throw new HttpException('Error al actualizar el cliente', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'CLIENTES',idAccionB:2,idRegistroB:id}
    return this.bitacoraService.registerBitacora(bitacora);
  }

  async bloqueoCliente(idCliente: number) {

    const clienteFound=await this.clientesRepository.findOneBy({idCliente:idCliente});

    if(!clienteFound){
      throw new HttpException('El cliente no existe', HttpStatus.NOT_FOUND);//codigo 404
    }
    
    let bloqueoCliente
    if(clienteFound.idEstatusC==1){
      bloqueoCliente=2
    }else if(clienteFound.idEstatusC==2){
      bloqueoCliente=1
    }    

    //ACTUALIZAMOS EL DATO DE FIJAR O NO
    await this.clientesRepository.update(
      { 
        idCliente:idCliente
      }, // Criterio: donde el ID esté en la lista userIds
      { idEstatusC: bloqueoCliente} // Valores a actualizar
    )

    return bloqueoCliente;
  }

  async remove(id: number,idUsuarioReq:number) {
    const clienteFound=await this.clientesRepository.findOne({
      where:{
        idCliente:id,
        idEstatusC:1
      }
    });

    if(!clienteFound){
      throw new HttpException('El cliente no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const clienteSave= await this.clientesRepository.query(`UPDATE clientes SET idEstatusC=0 WHERE idCliente=${id}`);

    if(!clienteSave){
      throw new HttpException('Error al eliminar el cliente', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'CLIENTES',idAccionB:5,idRegistroB:id}
    return this.bitacoraService.registerBitacora(bitacora);
  }
}
