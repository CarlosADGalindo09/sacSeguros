import { Injectable } from '@nestjs/common';
import { CreateCantidadContenedorDto } from './dto/create-cantidad-contenedor.dto';
import { UpdateCantidadContenedorDto } from './dto/update-cantidad-contenedor.dto';
import { CantidadContenedor } from './entities/cantidad-contenedor.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Proceso } from 'src/proceso/entities/proceso.entity';
import { format } from 'date-fns';

const fechaActual = new Date();

@Injectable()
export class CantidadContenedorService {

  constructor(@InjectRepository(CantidadContenedor) private cantidadContenedorRepository:Repository<CantidadContenedor>,
  @InjectRepository(Proceso) private procesoRepository:Repository<Proceso>){}

  create(createCantidadContenedorDto: CreateCantidadContenedorDto) {
    return 'This action adds a new cantidadContenedor';
  }

  /* findAll(idProveedor:number,idTipoContenedor:number,idMoneda:number) {
    return this.cantidadContenedorRepository.find({
      where:{
        idProveedorCC:idProveedor,
        idTipoContenedorCC:idTipoContenedor,
        idMonedaCC:idMoneda,
      }
    });
  } */

  findAllProveedorDos() {
    return this.cantidadContenedorRepository.find({
      where:{
        idProveedorCC:2,
      }
    });
  }

  findAllProveedorUno() {
    return this.cantidadContenedorRepository.find({
      where:{
        idProveedorCC:1,
        idTipoContenedorCC:1,
      }
    });
  }

  findOne(id: number) {
    return `This action returns a #${id} cantidadContenedor`;
  }

  async update(id: number, cantidadContenedor: UpdateCantidadContenedorDto) {
    
    const fechaHoy = format(fechaActual, 'yyyy-MM-dd');

    //ACTUALIZAMOS LAS SUMAS ASEGURADAS DE LOS CONTENEDORES
    //SECO
    await this.cantidadContenedorRepository.update(
      { 
        idCantidadContenedor:1
      }, // Criterio: donde el ID esté en la lista userIds
      { sumaAseguradaCC: Number(cantidadContenedor.sumaContenedorSecoUno.toFixed(2))} // Valores a actualizar
    )

    await this.cantidadContenedorRepository.update(
      { 
        idCantidadContenedor:2
      }, // Criterio: donde el ID esté en la lista userIds
      { sumaAseguradaCC: Number(cantidadContenedor.sumaContenedorSecoDos.toFixed(2))} // Valores a actualizar
    )

    //REFRIGERADO
    await this.cantidadContenedorRepository.update(
      { 
        idCantidadContenedor:5
      }, // Criterio: donde el ID esté en la lista userIds
      { sumaAseguradaCC: Number(cantidadContenedor.sumaContenedorRefrigeradoUno.toFixed(2))} // Valores a actualizar
    )

    await this.cantidadContenedorRepository.update(
      { 
        idCantidadContenedor:6
      }, // Criterio: donde el ID esté en la lista userIds
      { sumaAseguradaCC: Number(cantidadContenedor.sumaContenedorRefrigeradoDos.toFixed(2))} // Valores a actualizar
    )

    //ISOTANQUE
    await this.cantidadContenedorRepository.update(
      { 
        idCantidadContenedor:9
      }, // Criterio: donde el ID esté en la lista userIds
      { sumaAseguradaCC: Number(cantidadContenedor.sumaContenedorIsotanqueUno.toFixed(2))} // Valores a actualizar
    )

    await this.cantidadContenedorRepository.update(
      { 
        idCantidadContenedor:10
      }, // Criterio: donde el ID esté en la lista userIds
      { sumaAseguradaCC: Number(cantidadContenedor.sumaContenedorIsotanqueDos.toFixed(2))} // Valores a actualizar
    )

    await this.procesoRepository.update(
      { 
        idProceso:1
      }, // Criterio: donde el ID esté en la lista userIds
      { fechaProceso:fechaHoy } // Valores a actualizar
    )

    return 'ok';
  }

  remove(id: number) {
    return `This action removes a #${id} cantidadContenedor`;
  }
}
