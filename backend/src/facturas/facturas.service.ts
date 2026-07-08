import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateFacturasDto } from './dto/create-facturas.dto';
import { UpdateFacturasDto } from './dto/update-facturas.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Facturas } from './entities/facturas.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { RegisterBitacoraFacturaDto } from './dto/register-bitacora-factura.dto';
import { Seguros } from 'src/seguros/entities/seguros.entity';
import { CertificadoSeguro } from 'src/certificado-seguro/entities/certificado-seguro.entity';

@Injectable()
export class FacturasService {

  constructor(@InjectRepository(Facturas) private facturaRepository:Repository<Facturas>,
  @InjectRepository(Seguros) private seguroRepository:Repository<Seguros>,
  @InjectRepository(CertificadoSeguro) private certificadoSeguroRepository:Repository<CertificadoSeguro>,
    @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

  async create(createFacturasDto: CreateFacturasDto,idUsuarioReq) {

    //ACTUALIZAMOS EL ESTADO DEL CERTIFICADO
    const factura = createFacturasDto.serieLocalF + ' - ' + createFacturasDto.folioLocalF
    await this.certificadoSeguroRepository.update(
      { 
        idSeguroCS:createFacturasDto.idSeguroF,
        idEstatusCS:2
      }, // Criterio: donde el ID esté en la lista userIds
      { facturaCS: factura,
        idEstatusCS:3
      } // Valores a actualizar
    )

    //ACTUALIZAMOS EL ESTADO DEL SEGURO
    await this.certificadoSeguroRepository.update(
      { 
        idSeguroCS:createFacturasDto.idSeguroF,
        idEstatusCS:2
      }, // Criterio: donde el ID esté en la lista userIds
      { facturaCS: factura,
        idEstatusCS:3
      } // Valores a actualizar
    )

    const newFactura= this.facturaRepository.create(createFacturasDto);
    const facturaSave=await this.facturaRepository.save(newFactura);

    if(!facturaSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }
    
    //ACTUALIZAMOS EL ESTADO DEL SEGURO
    await this.seguroRepository.update(
      { 
        idSeguro:createFacturasDto.idSeguroF
      }, // Criterio: donde el ID esté en la lista userIds
      { idFacturaSeg: facturaSave.idFactura,
        idEstatusSeg:4
      } // Valores a actualizar
    )

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'FACTURAS',idAccionB:1,idRegistroB:facturaSave.idFactura}
    return this.registerBitacora(bitacora);
  }

  findAll() {
    return `This action returns all facturas`;
  }

  remove(id: number,idUsuarioReq) {
    return `This action removes a #${id} factura`;
  }

  //REGISTRAR EN BITACORA
    registerBitacora(bitacora:RegisterBitacoraFacturaDto){
      const newBitacora= this.bitacoraRepository.create(bitacora);
      return this.bitacoraRepository.save(newBitacora);
    }

}
