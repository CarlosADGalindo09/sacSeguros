import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateClientesDto } from './dto/create-clientes.dto';
import { UpdateClientesDto } from './dto/update-clientes.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { Clientes } from './entities/clientes.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { RegisterBitacoraClientesDto } from './dto/register-bitacora-clientes.dto';
import { DomicilioCliente } from 'src/domicilio-cliente/entities/domicilio-cliente.entity';
import { CreateDomicilioClienteDto } from 'src/domicilio-cliente/dto/create-domicilio-cliente.dto';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';

@Injectable()
export class ClientesService {

  constructor(@InjectRepository(Clientes) private clientesRepository:Repository<Clientes>,@InjectRepository(DomicilioCliente) private domicilioClienteRepository:Repository<DomicilioCliente>,
  @InjectRepository(Usuarios) private usuarioRepository:Repository<Usuarios>,
  @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

  async create(clientes: CreateClientesDto,idUsuarioReq:number) {
    const usuarioFound=await this.usuarioRepository.findOneBy({idUsuario:idUsuarioReq});

    if(usuarioFound?.idPerfilU===3){
      clientes.idClienteBaseC=usuarioFound?.idEmpresaU || 0;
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

    const emailExist= await this.clientesRepository.findOne({
      where:{
        correoC:clientes.correoC,
        idEstatusC:1
      }
    });

    if(emailExist){
      throw new HttpException('El correo ya existe', HttpStatus.CONFLICT);//codigo 404
    }

    const newCliente= this.clientesRepository.create(clientes);
    const clienteSave=await this.clientesRepository.save(newCliente);

    if(!clienteSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const domicilioCliente:CreateDomicilioClienteDto={idClienteDC:clienteSave.idCliente,codigoPostalDC:clientes.codigoPostalC,idPaisDC:clientes.idPaisC,idEstadoDC:clientes.idEstadoC,municipioDC:clientes.municipioC,coloniaDC:clientes.coloniaC,calleDC:clientes.calleC,numExteriorDC:clientes.numExteriorC,numInteriorDC:clientes.numInteriorC,diasVencimientoDC:clientes.diasVencimientoC,defaultDC:true}

    const newDomicilioCliente= this.domicilioClienteRepository.create(domicilioCliente);
    const domicilioClienteSave=await this.domicilioClienteRepository.save(newDomicilioCliente);

    if(!domicilioClienteSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'CLIENTES',idAccionB:1,idRegistroB:clienteSave.idCliente}
    return this.registerBitacora(bitacora);
  }

  findAll() {
    return this.clientesRepository.query('SELECT *,nomClienteBase,nomRegimenFiscal,nomFormaPago,nomPais,nomEstado,costoContenedorSecoSafeC,costoContenedorRefrigeradoSafeC,costoContenedorIsotanqueSafeC FROM clientes INNER JOIN cliente_base ON clientes.idClienteBaseC=cliente_base.idClienteBase INNER JOIN regimen_fiscal ON clientes.idRegimenFiscalC=regimen_fiscal.idRegimenFiscal INNER JOIN forma_pago ON clientes.idFormaPagoC=forma_pago.idFormaPago INNER JOIN paises ON clientes.idPaisC=paises.idPais INNER JOIN estados ON clientes.idEstadoC=estados.idEstado WHERE idEstatusC!=0');
  }

  async findAllId(idUsuario: number) {
    const usuarioFound=await this.usuarioRepository.findOneBy({idUsuario:idUsuario});

    return this.clientesRepository.query(`SELECT *,nomClienteBase,nomRegimenFiscal,nomFormaPago,nomPais,nomEstado,costoContenedorSecoSafeC,costoContenedorRefrigeradoSafeC,costoContenedorIsotanqueSafeC FROM clientes INNER JOIN cliente_base ON clientes.idClienteBaseC=cliente_base.idClienteBase INNER JOIN regimen_fiscal ON clientes.idRegimenFiscalC=regimen_fiscal.idRegimenFiscal INNER JOIN forma_pago ON clientes.idFormaPagoC=forma_pago.idFormaPago INNER JOIN paises ON clientes.idPaisC=paises.idPais INNER JOIN estados ON clientes.idEstadoC=estados.idEstado WHERE idEstatusC!=0 AND idClienteBaseC=${usuarioFound?.idEmpresaU}`);
  }

  async findAllIdSeguros(idClienteBase: number) {
    return this.clientesRepository.query(`SELECT *,nomClienteBase,nomRegimenFiscal,nomFormaPago,nomPais,nomEstado,costoContenedorSecoSafeC,costoContenedorRefrigeradoSafeC,costoContenedorIsotanqueSafeC FROM clientes INNER JOIN cliente_base ON clientes.idClienteBaseC=cliente_base.idClienteBase INNER JOIN regimen_fiscal ON clientes.idRegimenFiscalC=regimen_fiscal.idRegimenFiscal INNER JOIN forma_pago ON clientes.idFormaPagoC=forma_pago.idFormaPago INNER JOIN paises ON clientes.idPaisC=paises.idPais INNER JOIN estados ON clientes.idEstadoC=estados.idEstado WHERE idEstatusC!=0 AND idClienteBaseC=${idClienteBase}`);
  }

  async findOne(idCliente: number) {
    return this.clientesRepository.findOneBy({idCliente:idCliente});
  }
  
  async update(id: number, clientes: UpdateClientesDto,idUsuarioReq:number) {
    
    const usuarioFound=await this.usuarioRepository.findOneBy({idUsuario:idUsuarioReq});

    if(usuarioFound?.idPerfilU===3){
      clientes.idClienteBaseC=usuarioFound?.idEmpresaU || 0;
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

    const emailExist= await this.clientesRepository.findOne({
      where:{
        correoC:clientes.correoC,
        idEstatusC:1,
        idCliente: Not(id)
      }
    });

    if(emailExist){
      throw new HttpException('El correo ya existe', HttpStatus.CONFLICT);//codigo 404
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

    let clienteNew;
    if(clientes.calculoCuotaBasica==true && clienteFound.calculoCuotaBasica==true){
      const { calculoCuotaBasica, ...cliente } = clientes;
      clienteNew=cliente
    }else{
      clienteNew=clientes
    }
    const { calculoCuotaBasica, ...clienteFoundNew } = clienteFound;

    const clienteUpdate=Object.assign(clienteFoundNew,clienteNew);
    const clienteSave= await this.clientesRepository.save(clienteUpdate);

    if(!clienteSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'CLIENTES',idAccionB:2,idRegistroB:id}
    return this.registerBitacora(bitacora);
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
      throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'CLIENTES',idAccionB:5,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  //REGISTRAR EN BITACORA
  registerBitacora(bitacora:RegisterBitacoraClientesDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    return this.bitacoraRepository.save(newBitacora);
  }
}
