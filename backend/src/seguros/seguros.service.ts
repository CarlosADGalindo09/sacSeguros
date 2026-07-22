import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateSegurosDto } from './dto/create-seguros.dto';
import { UpdateSegurosDto } from './dto/update-seguros.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Seguros } from './entities/seguros.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { RegisterBitacoraSeguroDto } from './dto/register-bitacora-seguro.dto';
import { Asegurados } from 'src/asegurados/entities/asegurados.entity';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { Mercancias } from 'src/mercancias/entities/mercancias.entity';
import { Clientes } from 'src/clientes/entities/clientes.entity';
import { CuotasProveedor } from 'src/cuotas-proveedor/entities/cuotas-proveedor.entity';
import { Contenedores } from 'src/contenedores/entities/contenedores.entity';
import { Paises } from 'src/paises/entities/paises.entity';
import { TipoCambio } from 'src/tipo-cambio/entities/tipo-cambio.entity';
import { Empresa } from 'src/empresa/entities/empresa.entity';
import { CantidadContenedor } from 'src/cantidad-contenedor/entities/cantidad-contenedor.entity';
import { CertificadoSeguro } from 'src/certificado-seguro/entities/certificado-seguro.entity';
import { Cotizaciones } from 'src/cotizaciones/entities/cotizaciones.entity';
import { format } from 'date-fns';
import { SearchRangoComisiones } from './dto/search-rango-comisiones.dto';
import { ComisionistaCliente } from 'src/comisionista-cliente/entities/comisionista-cliente.entity';
import { DistribuidorCliente } from 'src/distribuidor-cliente/entities/distribuidor-cliente.entity';

const fechaActual = new Date();
const anoActual = fechaActual.getFullYear();
let seguroSave:any;
let cuotaSeguro:number=0;
let gastoExpedicion:number=0;
let seguroContratado:number=0;
let cuotaClienteSeguro:number=0;

@Injectable()
export class SegurosService {

  constructor(@InjectRepository(Seguros) private segurosRepository:Repository<Seguros>,
        @InjectRepository(Contenedores) private contenedorRepository:Repository<Contenedores>,
        @InjectRepository(Asegurados) private aseguradoMerRepository:Repository<Asegurados>,
        @InjectRepository(Usuarios) private usuarioRepository:Repository<Usuarios>,
        @InjectRepository(Mercancias) private mercanciaRepository:Repository<Mercancias>,
        @InjectRepository(Clientes) private clienteRepository:Repository<Clientes>,
        @InjectRepository(ComisionistaCliente) private comisionistaClienteRepository:Repository<ComisionistaCliente>,
        @InjectRepository(DistribuidorCliente) private distribuidorClienteRepository:Repository<DistribuidorCliente>,
        @InjectRepository(CuotasProveedor) private cuotaProveedorRepository:Repository<CuotasProveedor>,
        @InjectRepository(Paises) private paisesRepository:Repository<Paises>,
        @InjectRepository(TipoCambio) private tipoCambioRepository:Repository<TipoCambio>,
        @InjectRepository(Empresa) private empresaRepository:Repository<Empresa>,
        @InjectRepository(CantidadContenedor) private cantidadContenedorRepository:Repository<CantidadContenedor>,
        @InjectRepository(CertificadoSeguro) private certificadoRepository:Repository<CertificadoSeguro>,
        @InjectRepository(Cotizaciones) private cotizacionesRepository:Repository<Cotizaciones>,
        @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}
        
  async create(seguro: CreateSegurosDto,idUsuarioReq:number) {

    //ASIGNAMOS EL USUARIO QUE CAPTURO LA SOLICITUD
    seguro.idUsuarioSeg=idUsuarioReq;

    //OBTENEMOS LOS DATOS DEL USUARIO
    const usuarioFound=await this.usuarioRepository.findOneBy({idUsuario:idUsuarioReq});

    //SI EL USUARIO ES EMPLEADO DE OTRA EMPRESA LE ASIGAMOS EL CLIENTE BASE DEL USAURIO
    if(usuarioFound?.idPerfilU===3){
      seguro.idClienteBaseSeg=usuarioFound?.idEmpresaU || 0;
    }

    //OBTENEMOS EL ASEGURADO
    const aseguradoFound = await this.aseguradoMerRepository.findOneBy({defaultA:true});

    //ASIGNAMOS EL ASEGURADO
    seguro.idAseguradoSeg=aseguradoFound?.idAsegurado || 0;

    //VAMOS A VER QUE TIPO DE SEGURO SE LE VA A ASIGNAR DEPENDIENDO DE LOS DATOS CAPTURADOS

    //OBTENEMOS LOS DATOS DEL CLIENTE
    const clienteFound=await this.clienteRepository.findOneBy({idCliente:seguro.idClienteSeg});

    //VERIFICAMOS QUE CUOTA TIENE POR DEFAULT EL CLIENTE
    if(clienteFound?.calculoCuotaBasica==true){
      seguro.cuotaAsignadaClienteSeg=Number(clienteFound.cuotaBasicaNormalC);
    }else{
      seguro.cuotaAsignadaClienteSeg=Number(clienteFound?.cuotaTodoRiesgoNormalC);
    }

    //OBTENEMOS LOS DATOS DE LA EMPRESA
    const empresaFound=await this.empresaRepository.findOneBy({idEmpresa:1}); 

    //ASIGNAMOS EL IVA CON EL QUE SE VA A TRABAJAR
    seguro.ivaAsignadoSeg=Number(empresaFound?.cuotaIvaE)

    //VERIFICAMOS EL TIPO DE PROVEEDOR QUE ELIGIO
    //PROVEEEDOR UNO
    if(seguro.idProveedorSeg==1){

      //OBTENEMOS LAS CUOTAS DEL PROVEEDOR
      const cuotaProveedorFound=await this.cuotaProveedorRepository.findOneBy({idCuotaProveedor:1});

      //SOLICITUD DE CARGA
      if(seguro.idTipoSolicitudSeg==1){

        //OBTENEMOS LOS PAISES QUE SON EXCLUIDOS
        const paisOrigenCoberturaFound=await this.paisesRepository.findOneBy({idPais:seguro.idPaisOrigenCoberturaSeg});
        const paisDestinoCoberturaFound=await this.paisesRepository.findOneBy({idPais:seguro.idPaisDestinoCoberturaSeg});
        //OBTENEMOS LOS DATOS DE LA MERCANCIA
        const mercanciaFound=await this.mercanciaRepository.findOneBy({idMercancia:seguro.idMercanciaSeg});

        //SI EL COSTO DE LA MERCANCIA ESTA EN OTRA MONEDA QUE NO SEA LA MEXICANA HAY QUE CAMBIARLO
        if(seguro.idMonedaSeg!==1){

          //OBTENEMOS EL TIPO DE CAMBIO A LA MONEDA SELECCIONADA
          const tipoCambioSacFound=await this.tipoCambioRepository.findOneBy({idMonedaTC:seguro.idMonedaSeg,idEstatusTC:1});

          //ASIGNAMOS EL TIPO DE CAMBIO AL DIA
          seguro.tipoCambioMxnSeg=Number(tipoCambioSacFound?.importeTC);

          //ASIGNAMOS EL COSTO YA EN MXN
          seguro.costoMercanciaMxnSeg=Number(seguro.costoMercanciaSeg)*seguro.tipoCambioMxnSeg;
          const costoMercanciaVar=Number(seguro.costoMercanciaSeg)
          seguro.costoMercanciaSeg=Number(costoMercanciaVar)

        }else if(seguro.idMonedaSeg===1){

          //ASIGNAMOS EL COSTO YA EN MXN
          seguro.costoMercanciaMxnSeg=Number(seguro.costoMercanciaSeg);
          seguro.costoMercanciaSeg=Number(seguro.costoMercanciaMxnSeg)

        }

        //VERIFICAMOS SI ES BASICA O TODO RIESGO
        //BASICA
        if(seguro.seguroContratadoSeg===1){

          cuotaSeguro=Number(cuotaProveedorFound?.cuotaBasicaNormalProvCP);
          gastoExpedicion=Number(cuotaProveedorFound?.cuotaExpedicionNormalProvCP);
          seguroContratado=1;

          //CARGA SOBREDIMENSIONADA O VEHICULO EDAD MAYOR O TIPO DE MERCANCIA: MEDICAMENTOS O RECICLAJE
          if(seguro.cargaSobredimensionadaSeg==1 || Number(seguro.modeloSeg)<anoActual-29 || mercanciaFound?.idTipoMercanciaM===12 || mercanciaFound?.idTipoMercanciaM===25){

            cuotaSeguro=cuotaProveedorFound?.cuotaBasicaVariosProvCP || 0;
            gastoExpedicion=cuotaProveedorFound?.cuotaExpedicionVariosProvCP || 0;
            seguroContratado=2;
            
          }

          //TIPO DE MERCANCIA: MOTOS
          if(mercanciaFound?.idTipoMercanciaM===24){

            cuotaSeguro=cuotaProveedorFound?.cuotaBasicaMotoProvCP || 0;
            gastoExpedicion=cuotaProveedorFound?.cuotaExpedicionMotoProvCP || 0;
            seguroContratado=3;
          }

          //TIPO DE MERCANCIA: VIDRIO
          if(mercanciaFound?.idTipoMercanciaM===23){

            cuotaSeguro=cuotaProveedorFound?.cuotaBasicaVidrioProvCP || 0;
            gastoExpedicion=cuotaProveedorFound?.cuotaExpedicionVidrioProvCP || 0;
            seguroContratado=4;

          }

          //TIPO DE MERCANCIA: MINERALES
          if(mercanciaFound?.idTipoMercanciaM===14){

            cuotaSeguro=cuotaProveedorFound?.cuotaBasicaMineralesProvCP || 0;
            gastoExpedicion=cuotaProveedorFound?.cuotaExpedicionMineralesProvCP || 0;
            seguroContratado=5;

          }

        //TODO RIESGO
        }else if(seguro.seguroContratadoSeg===2){

          cuotaSeguro=cuotaProveedorFound?.cuotaTodoRiesgoNormalProvCP || 0;
          gastoExpedicion=cuotaProveedorFound?.cuotaExpedicionNormalProvCP || 0;
          seguroContratado=6;

          //CARGA SOBREDIMENSIONADA O VEHICULO EDAD MAYOR O TIPO DE MERCANCIA: MEDICAMENTOS O RECICLAJE
          if(seguro.cargaSobredimensionadaSeg==1 || Number(seguro.modeloSeg)<anoActual-29 || mercanciaFound?.idTipoMercanciaM===12 || mercanciaFound?.idTipoMercanciaM===25){

            cuotaSeguro=cuotaProveedorFound?.cuotaTodoRiesgoVariosProvCP || 0;
            gastoExpedicion=cuotaProveedorFound?.cuotaExpedicionVariosProvCP || 0;
            seguroContratado=7;
            
          }

          //TIPO DE MERCANCIA: MOTOS
          if(mercanciaFound?.idTipoMercanciaM===24){

            cuotaSeguro=cuotaProveedorFound?.cuotaTodoRiesgoMotoProvCP || 0;
            gastoExpedicion=cuotaProveedorFound?.cuotaExpedicionMotoProvCP || 0;
            seguroContratado=8;

          }

          //TIPO DE MERCANCIA: VIDRIO
          if(mercanciaFound?.idTipoMercanciaM===23){

            cuotaSeguro=cuotaProveedorFound?.cuotaTodoRiesgoVidrioProvCP || 0;
            gastoExpedicion=cuotaProveedorFound?.cuotaExpedicionVidrioProvCP || 0;
            seguroContratado=9;

          }

          //TIPO DE MERCANCIA: MINERALES
          if(mercanciaFound?.idTipoMercanciaM===14){

            cuotaSeguro=cuotaProveedorFound?.cuotaTodoRiesgoMineralesProvCP || 0;
            gastoExpedicion=cuotaProveedorFound?.cuotaExpedicionMineralesProvCP || 0;
            seguroContratado=10;

          }

        }//TODO RIESGO

        //OBTENEMOS LA PRIMA NETA DE LA MERCANCIA
        //seguro.primaNetaMercanciaProvSeg=(seguro.costoMercanciaMxnSeg || 0)*(cuotaSeguro/100);

        //ASIGNAMOS LOS VALORES
        seguro.seguroContratadoSeg=seguroContratado;
        seguro.cuotaAsignadaProvSeg=cuotaSeguro;
        seguro.gastoExpedicionProvSeg=gastoExpedicion;

        //VERIFICAMOS SI SE ASEGURO EL CONTENEDOR
        //ASEGURADO
        if(seguro.aseguraContenedorSeg===1){

          seguro.cuotaAsignadaContenedorProvSeg=Number(cuotaProveedorFound?.cuotaContenedoresProvCP);
          seguro.gastoExpedicionContenedorProvSeg=Number(cuotaProveedorFound?.cuotaExpedicionContenedoresProvCP);

          //DEDUCIBLE Y COBERTURA DE CONTENEDOR
          seguro.idDeducibleContenedorSeg=2;
          seguro.idCoberturaContenedorSeg=2;

          const costoAseguraContenedorRefrigerado = await this.cantidadContenedorRepository.findOneBy({idCantidadContenedor:clienteFound?.calcularContenedorRefrigeradoC})

          //CONTENEDOR
          if(Number(seguro.idCargaViajaSeg)===1){

            //UN SOLO CONTENEDOR
            const tipoContenedorUno = await this.contenedorRepository.findOneBy({idContenedor:seguro.idTipoContenedorUnoSeg});
        
            //VERIFICAMOS SI EL CONTENEDOR UNO ES SECA O REFRIGERADA
            //SECA
            if(tipoContenedorUno?.idTipoContenedorC==1){

              //VERIFICAMOS SI EN LA SOLICITUD EL CAPTURISTA MODIFICO LA FORMA DE CALCULAR LOS CONTENEDORES
              //CONTENEDOR UNO
              let costoAseguraContenedorUnoSeco
              if(seguro.calcularContenedorUnoSeg!=-1 && seguro.calcularContenedorUnoSeg!=clienteFound?.calcularContenedorSecoC){
                //OBTENEMOS LOS PRECIOS CON LOS QUE SE ASEGURAN LOS CONTENEDORES
                costoAseguraContenedorUnoSeco = await this.cantidadContenedorRepository.findOneBy({idCantidadContenedor:seguro?.calcularContenedorUnoSeg})
              }else{
                //OBTENEMOS LOS PRECIOS CON LOS QUE SE ASEGURAN LOS CONTENEDORES
                costoAseguraContenedorUnoSeco = await this.cantidadContenedorRepository.findOneBy({idCantidadContenedor:clienteFound?.calcularContenedorSecoC})

                seguro.calcularContenedorUnoSeg=Number(clienteFound?.calcularContenedorSecoC)
              }

              //ASIGNAMOS EL VALOR MAXIMO DEL CONTENEDOR UNO
              seguro.valorMaximoContenedorUnoProvSeg=Number(costoAseguraContenedorUnoSeco?.sumaAseguradaCC);

              if(seguro.valorMaximoContenedorUnoProvSeg==100000){
                //COSTO CONTENEDOR SECO UNO PARA CLIENTE
                seguro.costoContenedorUnoClienteSeg=Number(empresaFound?.cuotaContenedorSecoUnoSacE);
              }else{
                //COSTO CONTENEDOR SECO DOS PARA CLIENTE
                seguro.costoContenedorUnoClienteSeg=Number(empresaFound?.cuotaContenedorSecoDosSacE);
              }
              
              
            //REFRIGERADA
            }else{
              seguro.valorMaximoContenedorUnoProvSeg=Number(costoAseguraContenedorRefrigerado?.sumaAseguradaCC);
              //COSTO CONTENEDOR REFRIGERADO PARA CLIENTE
              seguro.costoContenedorUnoClienteSeg=Number(empresaFound?.cuotaContenedorRefrigeradoSacE);
                
              seguro.calcularContenedorDosSeg=Number(clienteFound?.calcularContenedorRefrigeradoC)
            }

            seguro.costoContenedorUnoProvSeg=(Number(seguro.cuotaAsignadaContenedorProvSeg)/100)*Number(seguro.valorMaximoContenedorUnoProvSeg);

            //SUMAMOS LOS COSTOS DE LOS CONTENEDORES
            seguro.costoPrimaNetaContenedorProvSeg=Number(seguro.costoContenedorUnoProvSeg)

            //DOS CONTENEDORES
            if(seguro.remolqueFullSeg==1){

              //CONTENEDOR DOS
              const tipoContenedorDos = await this.contenedorRepository.findOneBy({idContenedor:seguro.idTipoContenedorDosSeg});
          
              //VERIFICAMOS SI EL CONTENEDOR DOS ES SECA O REFRIGERADA
              //SECA
              if(tipoContenedorDos?.idTipoContenedorC==1){

                //VERIFICAMOS SI EN LA SOLICITUD EL CAPTURISTA MODIFICO LA FORMA DE CALCULAR LOS CONTENEDORES
                //CONTENEDOR DOS
                let costoAseguraContenedorDosSeco
                if(seguro.calcularContenedorDosSeg!=-1 && seguro.calcularContenedorDosSeg!=clienteFound?.calcularContenedorSecoC){
                  //OBTENEMOS LOS PRECIOS CON LOS QUE SE ASEGURAN LOS CONTENEDORES
                  costoAseguraContenedorDosSeco = await this.cantidadContenedorRepository.findOneBy({idCantidadContenedor:seguro?.calcularContenedorDosSeg})
                }else{
                  //OBTENEMOS LOS PRECIOS CON LOS QUE SE ASEGURAN LOS CONTENEDORES
                  costoAseguraContenedorDosSeco = await this.cantidadContenedorRepository.findOneBy({idCantidadContenedor:clienteFound?.calcularContenedorSecoC})

                  seguro.calcularContenedorDosSeg=Number(clienteFound?.calcularContenedorSecoC)
                }
                
                //ASIGNAMOS EL VALOR MAXIMO DEL CONTENEDOR DOS
                seguro.valorMaximoContenedorDosProvSeg=Number(costoAseguraContenedorDosSeco?.sumaAseguradaCC);

                if(seguro.valorMaximoContenedorDosProvSeg==100000){
                  //COSTO CONTENEDOR SECO UNO PARA CLIENTE
                  seguro.costoContenedorDosClienteSeg=Number(empresaFound?.cuotaContenedorSecoUnoSacE);
                }else{
                  //COSTO CONTENEDOR SECO DOS PARA CLIENTE
                  seguro.costoContenedorDosClienteSeg=Number(empresaFound?.cuotaContenedorSecoDosSacE);
                }
                
              //REFRIGERADA
              }else{
                seguro.valorMaximoContenedorDosProvSeg=Number(costoAseguraContenedorRefrigerado?.sumaAseguradaCC);
                //COSTO CONTENEDOR REFRIGERAD PARA CLIENTE
                seguro.costoContenedorDosClienteSeg=Number(empresaFound?.cuotaContenedorRefrigeradoSacE);
                
                seguro.calcularContenedorDosSeg=Number(clienteFound?.calcularContenedorRefrigeradoC)
              }

              seguro.costoContenedorDosProvSeg=(Number(seguro.cuotaAsignadaContenedorProvSeg)/100)*Number(seguro.valorMaximoContenedorDosProvSeg);

              //SUMAMOS LOS COSTOS DE LOS CONTENEDORES
              seguro.costoPrimaNetaContenedorProvSeg+=Number(seguro.costoContenedorDosProvSeg)

            }

          //CAJA SECA
          }else if(Number(seguro.idCargaViajaSeg)===2){

            //VERIFICAMOS SI EN LA SOLICITUD EL CAPTURISTA MODIFICO LA FORMA DE CALCULAR LOS CONTENEDORES
            //CONTENEDOR DOS
            let costoAseguraCajaSeco
            if(seguro.calcularCajaSeg!=-1 && seguro.calcularCajaSeg!=clienteFound?.calcularContenedorSecoC){
              //OBTENEMOS LOS PRECIOS CON LOS QUE SE ASEGURAN LOS CONTENEDORES
              costoAseguraCajaSeco = await this.cantidadContenedorRepository.findOneBy({idCantidadContenedor:seguro?.calcularCajaSeg})
            }else{
              //OBTENEMOS LOS PRECIOS CON LOS QUE SE ASEGURAN LOS CONTENEDORES
              costoAseguraCajaSeco = await this.cantidadContenedorRepository.findOneBy({idCantidadContenedor:clienteFound?.calcularContenedorSecoC})

              seguro.calcularCajaSeg=Number(clienteFound?.calcularContenedorSecoC)
            }
            
            seguro.valorMaximoContenedorUnoProvSeg=Number(costoAseguraCajaSeco?.sumaAseguradaCC);

            if(seguro.valorMaximoContenedorUnoProvSeg==100000){
              //COSTO CONTENEDOR SECO UNO PARA CLIENTE
                seguro.costoContenedorUnoClienteSeg=Number(empresaFound?.cuotaContenedorSecoUnoSacE);
            }else{
              //COSTO CONTENEDOR SECO DOS PARA CLIENTE
              seguro.costoContenedorUnoClienteSeg=Number(empresaFound?.cuotaContenedorSecoDosSacE);
            }

            seguro.costoContenedorUnoProvSeg=(Number(seguro.cuotaAsignadaContenedorProvSeg)/100)*Number(seguro.valorMaximoContenedorUnoProvSeg);

            //SUMAMOS LOS COSTOS DE LOS CONTENEDORES
            seguro.costoPrimaNetaContenedorProvSeg=Number(seguro.costoContenedorUnoProvSeg)

          //CAJA REFRIGERADA
          }else if(Number(seguro.idCargaViajaSeg)===3){

            seguro.valorMaximoContenedorUnoProvSeg=Number(costoAseguraContenedorRefrigerado?.sumaAseguradaCC);
            seguro.costoContenedorUnoProvSeg=(Number(seguro.cuotaAsignadaContenedorProvSeg)/100)*Number(seguro.valorMaximoContenedorUnoProvSeg);

            //COSTO CONTENEDOR REFRIGERADO PARA CLIENTE
            seguro.costoContenedorUnoClienteSeg=Number(empresaFound?.cuotaContenedorRefrigeradoSacE);

            //SUMAMOS LOS COSTOS DE LOS CONTENEDORES
            seguro.costoPrimaNetaContenedorProvSeg=Number(seguro.costoContenedorUnoProvSeg)

            seguro.calcularCajaSeg=Number(clienteFound?.calcularContenedorRefrigeradoC)

          }

        }

        //SI EL PAIS SELECCIONADO ESTA EXCLUIDO
        if(paisOrigenCoberturaFound?.excluidoProveedorUno==1 || paisDestinoCoberturaFound?.excluidoProveedorUno==1){

          seguro.idEstatusSeg=4
          seguro.idCoberturaMercanciaSeg=7
          
        //MERCANCIA EXCLUIDA
        }else if(mercanciaFound?.excluidoM==true){

          seguro.idEstatusSeg=4
          seguro.idCoberturaMercanciaSeg=8

        //SI EL COSTO DEL EMBARQUE ES MAYOR A LO QUE SE PUEDE ASEGURAR DEPENDIENDO LA MERCANCIA SE EXCLUYE
        }else if(seguro.costoMercanciaMxnSeg>Number(mercanciaFound?.valorMaximoM)){

          seguro.idEstatusSeg=4
          seguro.idCoberturaMercanciaSeg=9

        //NO CONTINUACION Y NO MAL ESTADO
        }else if(seguro.seguroContratadoSeg==6 && seguro.estadoMercanciaSeg==2){
          seguro.idCoberturaMercanciaSeg=3
          seguro.idDeducibleMercanciaSeg=3
        //NO CONTINUACION Y SI MAL ESTADO
        }else if(seguro.seguroContratadoSeg==6 && seguro.estadoMercanciaSeg==1){
          seguro.idCoberturaMercanciaSeg=1
          seguro.idDeducibleMercanciaSeg=3
        //SI CONTINUACION Y SI MAL ESTADO
        }else if(seguro.seguroContratadoSeg==1 && seguro.estadoMercanciaSeg==1){
          seguro.idCoberturaMercanciaSeg=1
          seguro.idDeducibleMercanciaSeg=3
        //SI CONTINUACION Y NO MAL ESTADO
        }else if(seguro.seguroContratadoSeg==1 && seguro.estadoMercanciaSeg==2){
          seguro.idCoberturaMercanciaSeg=2
          seguro.idDeducibleMercanciaSeg=3
        //BASICA ESPECIAL
        }else if(seguro.seguroContratadoSeg==2){
          seguro.idCoberturaMercanciaSeg=3
          seguro.idDeducibleMercanciaSeg=3
        //TODO RIESGO ESPECIAL
        }else if(seguro.seguroContratadoSeg==7){
          seguro.idCoberturaMercanciaSeg=3
          seguro.idDeducibleMercanciaSeg=3
        //BASICA MOTO Y VIDRIO
        }else if(seguro.seguroContratadoSeg==3 || seguro.seguroContratadoSeg==4){
          seguro.idCoberturaMercanciaSeg=4
          seguro.idDeducibleMercanciaSeg=5
        //TODO RIESGO MOTO Y VIDRIO
        }else if(seguro.seguroContratadoSeg==8 || seguro.seguroContratadoSeg==9){
          seguro.idCoberturaMercanciaSeg=5
          seguro.idDeducibleMercanciaSeg=5
        //BASICA MINERAL
        }else if(seguro.seguroContratadoSeg==5){
          seguro.idCoberturaMercanciaSeg=6
          seguro.idDeducibleMercanciaSeg=6
        //TODO RIESGO MINERAL
        }else if(seguro.seguroContratadoSeg==10){
          seguro.idCoberturaMercanciaSeg=6
          seguro.idDeducibleMercanciaSeg=6
        }else{
          //DEDUCIBLE Y COBERTURA PARA LA MERCANCIA
          seguro.idDeducibleMercanciaSeg=1
        }

      //SOLICITUD DE CONTENEDOR
      }else if(seguro.idTipoSolicitudSeg===2){

        seguro.cuotaAsignadaContenedorProvSeg=Number(cuotaProveedorFound?.cuotaContenedoresProvCP);
        seguro.gastoExpedicionContenedorProvSeg=Number(cuotaProveedorFound?.cuotaExpedicionContenedoresProvCP);

        //DEDUCIBLE Y COBERTURA DE CONTENEDOR
        seguro.idDeducibleContenedorSeg=2;
        seguro.idCoberturaContenedorSeg=2;

        const costoAseguraContenedorRefrigerado = await this.cantidadContenedorRepository.findOneBy({idCantidadContenedor:clienteFound?.calcularContenedorRefrigeradoC})

        //UN SOLO CONTENEDOR
        const tipoContenedorUno = await this.contenedorRepository.findOneBy({idContenedor:seguro.idTipoContenedorUnoSeg});
    
        //VERIFICAMOS SI EL CONTENEDOR UNO ES SECA O REFRIGERADA
        //SECA
        if(tipoContenedorUno?.idTipoContenedorC==1){

          //VERIFICAMOS SI EN LA SOLICITUD EL CAPTURISTA MODIFICO LA FORMA DE CALCULAR LOS CONTENEDORES
          //CONTENEDOR UNO
          let costoAseguraContenedorUnoSeco
          if(seguro.calcularContenedorUnoSeg!=-1 && seguro.calcularContenedorUnoSeg!=0 && seguro.calcularContenedorUnoSeg!=clienteFound?.calcularContenedorSecoC){
            //OBTENEMOS LOS PRECIOS CON LOS QUE SE ASEGURAN LOS CONTENEDORES
            costoAseguraContenedorUnoSeco = await this.cantidadContenedorRepository.findOneBy({idCantidadContenedor:seguro?.calcularContenedorUnoSeg})
          }else{
            //OBTENEMOS LOS PRECIOS CON LOS QUE SE ASEGURAN LOS CONTENEDORES
            costoAseguraContenedorUnoSeco = await this.cantidadContenedorRepository.findOneBy({idCantidadContenedor:clienteFound?.calcularContenedorSecoC})
          }

          //ASIGNAMOS EL VALOR MAXIMO DEL CONTENEDOR UNO
          seguro.valorMaximoContenedorUnoProvSeg=Number(costoAseguraContenedorUnoSeco?.sumaAseguradaCC);

          if(seguro.valorMaximoContenedorUnoProvSeg===100000){
            //COSTO CONTENEDOR SECO UNO PARA CLIENTE
            seguro.costoContenedorUnoClienteSeg=Number(empresaFound?.cuotaContenedorSecoUnoSacE);
            seguro.costoPrimaCobradaSinIvaSeg=Number(empresaFound?.cuotaContenedorSecoUnoSacE);
          }else{
            //COSTO CONTENEDOR SECO DOS PARA CLIENTE
            seguro.costoContenedorUnoClienteSeg=Number(empresaFound?.cuotaContenedorSecoDosSacE);
            seguro.costoPrimaCobradaSinIvaSeg=Number(empresaFound?.cuotaContenedorSecoDosSacE);
          }
          
        //REFRIGERADA
        }else{
          seguro.valorMaximoContenedorUnoProvSeg=Number(costoAseguraContenedorRefrigerado?.sumaAseguradaCC);
          //COSTO CONTENEDOR REFRIGERADO PARA CLIENTE
          seguro.costoContenedorUnoClienteSeg=Number(empresaFound?.cuotaContenedorRefrigeradoSacE);
          seguro.costoPrimaCobradaSinIvaSeg=Number(empresaFound?.cuotaContenedorRefrigeradoSacE);
        }

        seguro.costoContenedorUnoProvSeg=(Number(seguro.cuotaAsignadaContenedorProvSeg)/100)*Number(seguro.valorMaximoContenedorUnoProvSeg);

        //SACAMOS LOS COSTOS DE LOS CONTENEDORES EN EL PROVEEDOR
        seguro.costoPrimaNetaContenedorProvSeg=Number(seguro.costoContenedorUnoProvSeg)

        const ivaPrimaProvVar=(Number(seguro.costoContenedorUnoProvSeg)+Number(cuotaProveedorFound?.cuotaExpedicionContenedoresProvCP))*(Number(empresaFound?.cuotaIvaE)/100)

        seguro.ivaPrimaTotalProvSeg=ivaPrimaProvVar

        seguro.costoPrimaTotalProvSeg=ivaPrimaProvVar+Number(seguro.costoContenedorUnoProvSeg)+Number(cuotaProveedorFound?.cuotaExpedicionContenedoresProvCP)

        //SACAMOS LOS COSTOS DE LOS CONTENEDORES EN EL CLIENTE
        const ivaPrimaClienteVar=Number(seguro.costoPrimaCobradaSinIvaSeg)*(Number(empresaFound?.cuotaIvaE)/100)

        seguro.ivaPrimaCobradaClienteSeg=ivaPrimaClienteVar

        seguro.costoPrimaCobradaClienteSeg=ivaPrimaClienteVar+Number(seguro.costoPrimaCobradaSinIvaSeg)

      }//SOLICITUD DE CONTENEDOR

    //PROVEEDOR DOS
    }else if(seguro.idProveedorSeg==2){

      //SOLICITUD DE CONTENEDOR
      if(seguro.idTipoSolicitudSeg==18018){

        //UN SOLO CONTENEDOR
        const tipoContenedorUno = await this.contenedorRepository.findOneBy({idContenedor:seguro.idTipoContenedorUnoSeg});
    
        //VERIFICAMOS SI EL CONTENEDOR UNO ES SECA O REFRIGERADA
        //SECA
        if(tipoContenedorUno?.idTipoContenedorC==1){

          //COSTO CONTENEDOR SECO UNO PARA CLIENTE
          seguro.costoContenedorUnoClienteSeg=Number(empresaFound?.costoContenedorSecoSafeSacE);
          seguro.costoPrimaCobradaSinIvaSeg=Number(empresaFound?.costoContenedorSecoSafeSacE);
          
        //REFRIGERADA
        }else if(tipoContenedorUno?.idTipoContenedorC==2){
          //COSTO CONTENEDOR REFRIGERADO PARA CLIENTE
          seguro.costoContenedorUnoClienteSeg=Number(empresaFound?.costoContenedorRefrigeradoSafeSacE);
          seguro.costoPrimaCobradaSinIvaSeg=Number(empresaFound?.costoContenedorRefrigeradoSafeSacE);

        //ISOTANQUE
        }else if(tipoContenedorUno?.idTipoContenedorC==3){

          //COSTO CONTENEDOR ISOTANQUE PARA CLIENTE
          seguro.costoContenedorUnoClienteSeg=Number(empresaFound?.costoContenedorIsotanqueSafeSacE);
          seguro.costoPrimaCobradaSinIvaSeg=Number(empresaFound?.costoContenedorIsotanqueSafeSacE);

        }

      }else{

          //ASIGNAMOS EL COSTO YA EN MXN
          seguro.costoMercanciaMxnSeg=Number(seguro.costoMercanciaSeg);
          seguro.costoMercanciaSeg=Number(seguro.costoMercanciaMxnSeg)

      }

    }

    //GUARDAMOS LA SOLICITUD DE SEGURO
    const newSeguro= this.segurosRepository.create(seguro);
    seguroSave=await this.segurosRepository.save(newSeguro);

    if(!seguroSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'SEGUROS',idAccionB:1,idRegistroB:seguroSave.idSeguro}
    
    await this.registerBitacora(bitacora);
    
    const getSeguros= await this.findOne(Number(seguroSave.idSeguro))

    return getSeguros;
  }

  async findAll() {
    return this.segurosRepository.query(`SELECT idSeguro,idProveedorSeg,idClienteBaseSeg,nomClienteBase,idBeneficiarioSeg,nomBeneficiario,rfcB,codigoPostalB,e4.nomEstado AS estadoB,municipioB,coloniaB,calleB,numExteriorB,numInteriorB,nomBeneficiarioDosSeg,numGuiaSeg,idCargaViajaSeg,idCargaViajaDosSeg,remolqueFullSeg,cargaSobredimensionadaSeg,aseguraContenedorSeg,fechaCoberturaSeg,horaCoberturaSeg,fechaLlegadaSeg,numCajaSeg,calcularCajaSeg,numContenedorUnoSeg,idTipoContenedorUnoSeg,idCantidadContenedorUnoSeg,c1.nomContenedor AS nomContenedorUno,calcularContenedorUnoSeg,numContenedorDosSeg,idTipoContenedorDosSeg,idCantidadContenedorDosSeg,c2.nomContenedor AS nomContenedorDos,calcularContenedorDosSeg,nomLineaTransporteSeg,idLineaTransporteSeg,nomLineaTransporte,idVehiculoSeg,nomVehiculo,placasSeg,marcaSeg,serieSeg,colorSeg,modeloSeg,aceptoModeloSeg,motorSeg,nomChoferSeg,idTransporteSeg,nomTransporte,idBuqueSeg,nomBuque,numViajeBuqueSeg,idEmbarqueSeg,nomEmbarque,tieneGpsSeg,idTrasladoSeg,nomTraslado,idPaisOrigenSeg,p1.nomPais AS nomPaisOrigen,referenciaSeg,idPaisOrigenCoberturaSeg,p2.nomPais AS nomPaisOrigenCobertura,idPaisDestinoCoberturaSeg,p3.nomPais AS nomPaisDestinoCobertura,municipioOrigenCoberturaSeg,municipioDestinoCoberturaSeg,redondoSeg,idPaisDestinoRedondoSeg,p4.nomPais AS nomPaisDestinoRedondo,idEstadoOrigenCoberturaSeg,e1.nomEstado AS nomEstadoOrigenCobertura,idEstadoDestinoCoberturaSeg,e2.nomEstado AS nomEstadoDestinoCobertura,idEstadoDestinoRedondoSeg,e3.nomEstado AS nomEstadoDestinoRedondo,ciudadDestinoRedondoSeg,idUbicacionBienesSeg,nomUbicacionBien,idPuertoCargaSeg,pa1.nomPuertoAeropuerto AS nomPuertoCarga,idPuertoDescargaSeg,pa2.nomPuertoAeropuerto AS nomPuertoDescarga,rutaViajeSeg,mercanciaSeg,idMercanciaSeg,nomComodity,idEmpaqueSeg,nomEmpaque,idMonedaSeg,nomMoneda,costoMercanciaSeg,incrementalSeg,tipoCambioMxnSeg,costoMercanciaMxnSeg,estadoMercanciaSeg,seguroContratadoSeg,cuotaAsignadaProvSeg,gastoExpedicionProvSeg,primaNetaMercanciaProvSeg,cuotaAsignadaContenedorProvSeg,gastoExpedicionContenedorProvSeg,valorMaximoContenedorUnoProvSeg,valorMaximoContenedorDosProvSeg,costoContenedorUnoProvSeg,costoContenedorDosProvSeg,costoPrimaNetaContenedorProvSeg,costoPrimaNetaAgenteProvSeg,ivaAsignadoSeg,ivaPrimaTotalProvSeg,costoPrimaTotalProvSeg,costoContenedorUnoClienteSeg,costoContenedorDosClienteSeg,cuotaAsignadaClienteSeg,isCuotaMinimaSeg,costoPrimaCobradaSinIvaSeg,ivaPrimaCobradaClienteSeg,costoPrimaCobradaClienteSeg,idCarreteraSeg,nomCarretera,observacionSeg,idClienteSeg,nomCliente,rfcC,correoC,nomFormaPago,idDomicilioClienteSeg,codigoPostalDC,e5.nomEstado AS estadoDC,municipioDC,coloniaDC,calleDC,numExteriorDC,numInteriorDC,idCoberturaMercanciaSeg,co1.nomCobertura AS nomCoberturaMercancia,idCoberturaContenedorSeg,co2.nomCobertura AS nomCoberturaContenedor,idDeducibleMercanciaSeg,d1.nomDeducible AS nomDeducibleMercancia,idDeducibleContenedorSeg,d2.nomDeducible AS nomDeducibleContenedor,idCertificadoSeg,certificadoUnoCS,fechaAltaCS,idEstatusCS,idAseguradoSeg,nomAsegurado,idTipoSolicitudSeg,idUsuarioSeg,nomUsuario,fechaAltaSeg,idEstatusSeg,idFacturaSeg,idSeguroSafeLinkSeg,numOperacionSafeLinkSeg,numSeguridadSafeLinkSeg,fijarSeg FROM seguros LEFT JOIN cliente_base ON seguros.idClienteBaseSeg=cliente_base.idClienteBase LEFT JOIN beneficiarios ON seguros.idBeneficiarioSeg=beneficiarios.idBeneficiario LEFT JOIN contenedores c1 ON seguros.idTipoContenedorUnoSeg=c1.idContenedor LEFT JOIN contenedores c2 ON seguros.idTipoContenedorDosSeg=c2.idContenedor LEFT JOIN linea_transporte ON seguros.idLineaTransporteSeg=linea_transporte.idLineaTransporte LEFT JOIN vehiculos ON seguros.idVehiculoSeg=vehiculos.idVehiculo LEFT JOIN transportes ON seguros.idTransporteSeg=transportes.idTransporte LEFT JOIN buques ON seguros.idBuqueSeg=buques.idBuque LEFT JOIN embarques ON seguros.idEmbarqueSeg=embarques.idEmbarque LEFT JOIN traslados ON seguros.idTrasladoSeg=traslados.idTraslado LEFT JOIN paises p1 ON seguros.idPaisOrigenSeg=p1.idPais LEFT JOIN paises p2 ON seguros.idPaisOrigenCoberturaSeg=p2.idPais LEFT JOIN paises p3 ON seguros.idPaisDestinoCoberturaSeg=p3.idPais LEFT JOIN paises p4 ON seguros.idPaisDestinoRedondoSeg=p4.idPais LEFT JOIN estados e1 ON seguros.idEstadoOrigenCoberturaSeg=e1.idEstado LEFT JOIN estados e2 ON seguros.idEstadoDestinoCoberturaSeg=e2.idEstado LEFT JOIN estados e3 ON seguros.idEstadoDestinoRedondoSeg=e3.idEstado LEFT JOIN estados e4 ON beneficiarios.idEstadoB=e4.idEstado LEFT JOIN ubicaciones_bienes ON seguros.idUbicacionBienesSeg=ubicaciones_bienes.idUbicacionBien LEFT JOIN puerto_aeropuerto pa1 ON seguros.idPuertoCargaSeg=pa1.idPuertoAeropuerto LEFT JOIN puerto_aeropuerto pa2 ON seguros.idPuertoDescargaSeg=pa2.idPuertoAeropuerto LEFT JOIN comodities ON seguros.idMercanciaSeg=comodities.idComodity LEFT JOIN empaques ON seguros.idEmpaqueSeg=empaques.idEmpaque LEFT JOIN monedas ON seguros.idMonedaSeg=monedas.idMoneda LEFT JOIN carreteras ON seguros.idCarreteraSeg=carreteras.idCarretera LEFT JOIN clientes ON seguros.idClienteSeg=clientes.idCliente LEFT JOIN forma_pago ON clientes.idFormaPagoC=forma_pago.idFormaPago LEFT JOIN domicilio_cliente ON seguros.idDomicilioClienteSeg=domicilio_cliente.idDomicilioCliente LEFT JOIN estados e5 ON domicilio_cliente.idEstadoDC=e5.idEstado LEFT JOIN coberturas co1 ON seguros.idCoberturaMercanciaSeg=co1.idCobertura LEFT JOIN coberturas co2 ON seguros.idCoberturaContenedorSeg=co2.idCobertura LEFT JOIN deducibles d1 ON seguros.idDeducibleMercanciaSeg=d1.idDeducible LEFT JOIN deducibles d2 ON seguros.idDeducibleContenedorSeg=d2.idDeducible LEFT JOIN asegurados ON seguros.idAseguradoSeg=asegurados.idAsegurado LEFT JOIN certificado_seguro ON seguros.idCertificadoSeg=certificado_seguro.idCertificadoSeguro LEFT JOIN usuarios ON seguros.idUsuarioSeg=usuarios.idUsuario ORDER BY fijarSeg DESC, idSeguro DESC`);

  }

  findAllMisSeguros(idUSuario:number) {
    return this.segurosRepository.query(`SELECT idSeguro,idProveedorSeg,idClienteBaseSeg,nomClienteBase,idBeneficiarioSeg,nomBeneficiario,rfcB,codigoPostalB,e4.nomEstado AS estadoB,municipioB,coloniaB,calleB,numExteriorB,numInteriorB,nomBeneficiarioDosSeg,numGuiaSeg,idCargaViajaSeg,idCargaViajaDosSeg,remolqueFullSeg,cargaSobredimensionadaSeg,aseguraContenedorSeg,fechaCoberturaSeg,horaCoberturaSeg,fechaLlegadaSeg,numCajaSeg,calcularCajaSeg,numContenedorUnoSeg,idTipoContenedorUnoSeg,idCantidadContenedorUnoSeg,c1.nomContenedor AS nomContenedorUno,calcularContenedorUnoSeg,numContenedorDosSeg,idTipoContenedorDosSeg,idCantidadContenedorDosSeg,c2.nomContenedor AS nomContenedorDos,calcularContenedorDosSeg,nomLineaTransporteSeg,idLineaTransporteSeg,nomLineaTransporte,idVehiculoSeg,nomVehiculo,placasSeg,marcaSeg,serieSeg,colorSeg,modeloSeg,aceptoModeloSeg,motorSeg,nomChoferSeg,idTransporteSeg,nomTransporte,idBuqueSeg,nomBuque,numViajeBuqueSeg,idEmbarqueSeg,nomEmbarque,tieneGpsSeg,idTrasladoSeg,nomTraslado,idPaisOrigenSeg,p1.nomPais AS nomPaisOrigen,referenciaSeg,idPaisOrigenCoberturaSeg,p2.nomPais AS nomPaisOrigenCobertura,idPaisDestinoCoberturaSeg,p3.nomPais AS nomPaisDestinoCobertura,municipioOrigenCoberturaSeg,municipioDestinoCoberturaSeg,redondoSeg,idPaisDestinoRedondoSeg,p4.nomPais AS nomPaisDestinoRedondo,idEstadoOrigenCoberturaSeg,e1.nomEstado AS nomEstadoOrigenCobertura,idEstadoDestinoCoberturaSeg,e2.nomEstado AS nomEstadoDestinoCobertura,idEstadoDestinoRedondoSeg,e3.nomEstado AS nomEstadoDestinoRedondo,ciudadDestinoRedondoSeg,idUbicacionBienesSeg,nomUbicacionBien,idPuertoCargaSeg,pa1.nomPuertoAeropuerto AS nomPuertoCarga,idPuertoDescargaSeg,pa2.nomPuertoAeropuerto AS nomPuertoDescarga,rutaViajeSeg,mercanciaSeg,idMercanciaSeg,nomComodity,idEmpaqueSeg,nomEmpaque,idMonedaSeg,nomMoneda,costoMercanciaSeg,incrementalSeg,tipoCambioMxnSeg,costoMercanciaMxnSeg,estadoMercanciaSeg,seguroContratadoSeg,cuotaAsignadaProvSeg,gastoExpedicionProvSeg,primaNetaMercanciaProvSeg,cuotaAsignadaContenedorProvSeg,gastoExpedicionContenedorProvSeg,valorMaximoContenedorUnoProvSeg,valorMaximoContenedorDosProvSeg,costoContenedorUnoProvSeg,costoContenedorDosProvSeg,costoPrimaNetaContenedorProvSeg,costoPrimaNetaAgenteProvSeg,ivaAsignadoSeg,ivaPrimaTotalProvSeg,costoPrimaTotalProvSeg,costoContenedorUnoClienteSeg,costoContenedorDosClienteSeg,cuotaAsignadaClienteSeg,isCuotaMinimaSeg,costoPrimaCobradaSinIvaSeg,ivaPrimaCobradaClienteSeg,costoPrimaCobradaClienteSeg,idCarreteraSeg,nomCarretera,observacionSeg,idClienteSeg,nomCliente,rfcC,correoC,nomFormaPago,idDomicilioClienteSeg,codigoPostalDC,e5.nomEstado AS estadoDC,municipioDC,coloniaDC,calleDC,numExteriorDC,numInteriorDC,idCoberturaMercanciaSeg,co1.nomCobertura AS nomCoberturaMercancia,idCoberturaContenedorSeg,co2.nomCobertura AS nomCoberturaContenedor,idDeducibleMercanciaSeg,d1.nomDeducible AS nomDeducibleMercancia,idDeducibleContenedorSeg,d2.nomDeducible AS nomDeducibleContenedor,idCertificadoSeg,certificadoUnoCS,fechaAltaCS,idEstatusCS,idAseguradoSeg,nomAsegurado,idTipoSolicitudSeg,idUsuarioSeg,nomUsuario,fechaAltaSeg,idEstatusSeg,idFacturaSeg,idSeguroSafeLinkSeg,numOperacionSafeLinkSeg,numSeguridadSafeLinkSeg,fijarSeg FROM seguros LEFT JOIN cliente_base ON seguros.idClienteBaseSeg=cliente_base.idClienteBase LEFT JOIN beneficiarios ON seguros.idBeneficiarioSeg=beneficiarios.idBeneficiario LEFT JOIN contenedores c1 ON seguros.idTipoContenedorUnoSeg=c1.idContenedor LEFT JOIN contenedores c2 ON seguros.idTipoContenedorDosSeg=c2.idContenedor LEFT JOIN linea_transporte ON seguros.idLineaTransporteSeg=linea_transporte.idLineaTransporte LEFT JOIN vehiculos ON seguros.idVehiculoSeg=vehiculos.idVehiculo LEFT JOIN transportes ON seguros.idTransporteSeg=transportes.idTransporte LEFT JOIN buques ON seguros.idBuqueSeg=buques.idBuque LEFT JOIN embarques ON seguros.idEmbarqueSeg=embarques.idEmbarque LEFT JOIN traslados ON seguros.idTrasladoSeg=traslados.idTraslado LEFT JOIN paises p1 ON seguros.idPaisOrigenSeg=p1.idPais LEFT JOIN paises p2 ON seguros.idPaisOrigenCoberturaSeg=p2.idPais LEFT JOIN paises p3 ON seguros.idPaisDestinoCoberturaSeg=p3.idPais LEFT JOIN paises p4 ON seguros.idPaisDestinoRedondoSeg=p4.idPais LEFT JOIN estados e1 ON seguros.idEstadoOrigenCoberturaSeg=e1.idEstado LEFT JOIN estados e2 ON seguros.idEstadoDestinoCoberturaSeg=e2.idEstado LEFT JOIN estados e3 ON seguros.idEstadoDestinoRedondoSeg=e3.idEstado LEFT JOIN estados e4 ON beneficiarios.idEstadoB=e4.idEstado LEFT JOIN ubicaciones_bienes ON seguros.idUbicacionBienesSeg=ubicaciones_bienes.idUbicacionBien LEFT JOIN puerto_aeropuerto pa1 ON seguros.idPuertoCargaSeg=pa1.idPuertoAeropuerto LEFT JOIN puerto_aeropuerto pa2 ON seguros.idPuertoDescargaSeg=pa2.idPuertoAeropuerto LEFT JOIN comodities ON seguros.idMercanciaSeg=comodities.idComodity LEFT JOIN empaques ON seguros.idEmpaqueSeg=empaques.idEmpaque LEFT JOIN monedas ON seguros.idMonedaSeg=monedas.idMoneda LEFT JOIN carreteras ON seguros.idCarreteraSeg=carreteras.idCarretera LEFT JOIN clientes ON seguros.idClienteSeg=clientes.idCliente LEFT JOIN forma_pago ON clientes.idFormaPagoC=forma_pago.idFormaPago LEFT JOIN domicilio_cliente ON seguros.idDomicilioClienteSeg=domicilio_cliente.idDomicilioCliente LEFT JOIN estados e5 ON domicilio_cliente.idEstadoDC=e5.idEstado LEFT JOIN coberturas co1 ON seguros.idCoberturaMercanciaSeg=co1.idCobertura LEFT JOIN coberturas co2 ON seguros.idCoberturaContenedorSeg=co2.idCobertura LEFT JOIN deducibles d1 ON seguros.idDeducibleMercanciaSeg=d1.idDeducible LEFT JOIN deducibles d2 ON seguros.idDeducibleContenedorSeg=d2.idDeducible LEFT JOIN asegurados ON seguros.idAseguradoSeg=asegurados.idAsegurado LEFT JOIN certificado_seguro ON seguros.idCertificadoSeg=certificado_seguro.idCertificadoSeguro LEFT JOIN usuarios ON seguros.idUsuarioSeg=usuarios.idUsuario WHERE idUsuarioSeg=${idUSuario} ORDER BY fijarSeg DESC, idSeguro DESC`);
  }

  async findOne(id: number) {
    
    const seguroOne = await this.segurosRepository.query(`SELECT idSeguro,idProveedorSeg,idClienteBaseSeg,nomClienteBase,idBeneficiarioSeg,nomBeneficiario,rfcB,codigoPostalB,e4.nomEstado AS estadoB,municipioB,coloniaB,calleB,numExteriorB,numInteriorB,idBeneficiarioSafeLink,nomBeneficiarioDosSeg,numGuiaSeg,idCargaViajaSeg,idCargaViajaDosSeg,remolqueFullSeg,cargaSobredimensionadaSeg,aseguraContenedorSeg,fechaCoberturaSeg,horaCoberturaSeg,fechaLlegadaSeg,numCajaSeg,calcularCajaSeg,numContenedorUnoSeg,idTipoContenedorUnoSeg,idCantidadContenedorUnoSeg,c1.nomContenedor AS nomContenedorUno,calcularContenedorUnoSeg,numContenedorDosSeg,idTipoContenedorDosSeg,idCantidadContenedorDosSeg,c2.nomContenedor AS nomContenedorDos,calcularContenedorDosSeg,nomLineaTransporteSeg,idLineaTransporteSeg,nomLineaTransporte,idVehiculoSeg,nomVehiculo,placasSeg,marcaSeg,serieSeg,colorSeg,modeloSeg,aceptoModeloSeg,motorSeg,nomChoferSeg,idTransporteSeg,nomTransporte,idBuqueSeg,nomBuque,numViajeBuqueSeg,idEmbarqueSeg,nomEmbarque,tieneGpsSeg,idTrasladoSeg,nomTraslado,idPaisOrigenSeg,p1.nomPais AS nomPaisOrigen,referenciaSeg,idPaisOrigenCoberturaSeg,p2.nomPais AS nomPaisOrigenCobertura,idPaisDestinoCoberturaSeg,p3.nomPais AS nomPaisDestinoCobertura,municipioOrigenCoberturaSeg,municipioDestinoCoberturaSeg,redondoSeg,idPaisDestinoRedondoSeg,p4.nomPais AS nomPaisDestinoRedondo,idEstadoOrigenCoberturaSeg,e1.nomEstado AS nomEstadoOrigenCobertura,idEstadoDestinoCoberturaSeg,e2.nomEstado AS nomEstadoDestinoCobertura,idEstadoDestinoRedondoSeg,e3.nomEstado AS nomEstadoDestinoRedondo,ciudadDestinoRedondoSeg,idUbicacionBienesSeg,nomUbicacionBien,idPuertoCargaSeg,pa1.nomPuertoAeropuerto AS nomPuertoCarga,idPuertoDescargaSeg,pa2.nomPuertoAeropuerto AS nomPuertoDescarga,rutaViajeSeg,mercanciaSeg,idMercanciaSeg,nomComodity,idEmpaqueSeg,nomEmpaque,idMonedaSeg,nomMoneda,costoMercanciaSeg,incrementalSeg,tipoCambioMxnSeg,costoMercanciaMxnSeg,estadoMercanciaSeg,seguroContratadoSeg,cuotaAsignadaProvSeg,gastoExpedicionProvSeg,primaNetaMercanciaProvSeg,cuotaAsignadaContenedorProvSeg,gastoExpedicionContenedorProvSeg,valorMaximoContenedorUnoProvSeg,valorMaximoContenedorDosProvSeg,costoContenedorUnoProvSeg,costoContenedorDosProvSeg,costoPrimaNetaContenedorProvSeg,costoPrimaNetaAgenteProvSeg,ivaAsignadoSeg,ivaPrimaTotalProvSeg,costoPrimaTotalProvSeg,costoContenedorUnoClienteSeg,costoContenedorDosClienteSeg,cuotaAsignadaClienteSeg,isCuotaMinimaSeg,costoPrimaCobradaSinIvaSeg,ivaPrimaCobradaClienteSeg,costoPrimaCobradaClienteSeg,idCarreteraSeg,nomCarretera,observacionSeg,idClienteSeg,nomCliente,rfcC,correoC,nomFormaPago,nomRegimenFiscal,idDomicilioClienteSeg,codigoPostalDC,e5.nomEstado AS estadoDC,municipioDC,coloniaDC,calleDC,numExteriorDC,numInteriorDC,idCoberturaMercanciaSeg,co1.nomCobertura AS nomCoberturaMercancia,idCoberturaContenedorSeg,co2.nomCobertura AS nomCoberturaContenedor,idDeducibleMercanciaSeg,d1.nomDeducible AS nomDeducibleMercancia,idDeducibleContenedorSeg,d2.nomDeducible AS nomDeducibleContenedor,idCertificadoSeg,certificadoUnoCS,fechaAltaCS,idEstatusCS,idAseguradoSeg,nomAsegurado,idTipoSolicitudSeg,idUsuarioSeg,nomUsuario,fechaAltaSeg,idEstatusSeg,idFacturaSeg,idSeguroSafeLinkSeg,numOperacionSafeLinkSeg,numSeguridadSafeLinkSeg,fijarSeg FROM seguros LEFT JOIN cliente_base ON seguros.idClienteBaseSeg=cliente_base.idClienteBase LEFT JOIN beneficiarios ON seguros.idBeneficiarioSeg=beneficiarios.idBeneficiario LEFT JOIN contenedores c1 ON seguros.idTipoContenedorUnoSeg=c1.idContenedor LEFT JOIN contenedores c2 ON seguros.idTipoContenedorDosSeg=c2.idContenedor LEFT JOIN linea_transporte ON seguros.idLineaTransporteSeg=linea_transporte.idLineaTransporte LEFT JOIN vehiculos ON seguros.idVehiculoSeg=vehiculos.idVehiculo LEFT JOIN transportes ON seguros.idTransporteSeg=transportes.idTransporte LEFT JOIN buques ON seguros.idBuqueSeg=buques.idBuque LEFT JOIN embarques ON seguros.idEmbarqueSeg=embarques.idEmbarque LEFT JOIN traslados ON seguros.idTrasladoSeg=traslados.idTraslado LEFT JOIN paises p1 ON seguros.idPaisOrigenSeg=p1.idPais LEFT JOIN paises p2 ON seguros.idPaisOrigenCoberturaSeg=p2.idPais LEFT JOIN paises p3 ON seguros.idPaisDestinoCoberturaSeg=p3.idPais LEFT JOIN paises p4 ON seguros.idPaisDestinoRedondoSeg=p4.idPais LEFT JOIN estados e1 ON seguros.idEstadoOrigenCoberturaSeg=e1.idEstado LEFT JOIN estados e2 ON seguros.idEstadoDestinoCoberturaSeg=e2.idEstado LEFT JOIN estados e3 ON seguros.idEstadoDestinoRedondoSeg=e3.idEstado LEFT JOIN estados e4 ON beneficiarios.idEstadoB=e4.idEstado LEFT JOIN ubicaciones_bienes ON seguros.idUbicacionBienesSeg=ubicaciones_bienes.idUbicacionBien LEFT JOIN puerto_aeropuerto pa1 ON seguros.idPuertoCargaSeg=pa1.idPuertoAeropuerto LEFT JOIN puerto_aeropuerto pa2 ON seguros.idPuertoDescargaSeg=pa2.idPuertoAeropuerto LEFT JOIN comodities ON seguros.idMercanciaSeg=comodities.idComodity LEFT JOIN empaques ON seguros.idEmpaqueSeg=empaques.idEmpaque LEFT JOIN monedas ON seguros.idMonedaSeg=monedas.idMoneda LEFT JOIN carreteras ON seguros.idCarreteraSeg=carreteras.idCarretera LEFT JOIN clientes ON seguros.idClienteSeg=clientes.idCliente LEFT JOIN forma_pago ON clientes.idFormaPagoC=forma_pago.idFormaPago LEFT JOIN regimen_fiscal ON clientes.idRegimenFiscalC=regimen_fiscal.idRegimenFiscal LEFT JOIN domicilio_cliente ON seguros.idDomicilioClienteSeg=domicilio_cliente.idDomicilioCliente LEFT JOIN estados e5 ON domicilio_cliente.idEstadoDC=e5.idEstado LEFT JOIN coberturas co1 ON seguros.idCoberturaMercanciaSeg=co1.idCobertura LEFT JOIN coberturas co2 ON seguros.idCoberturaContenedorSeg=co2.idCobertura LEFT JOIN deducibles d1 ON seguros.idDeducibleMercanciaSeg=d1.idDeducible LEFT JOIN deducibles d2 ON seguros.idDeducibleContenedorSeg=d2.idDeducible LEFT JOIN asegurados ON seguros.idAseguradoSeg=asegurados.idAsegurado LEFT JOIN certificado_seguro ON seguros.idCertificadoSeg=certificado_seguro.idCertificadoSeguro LEFT JOIN usuarios ON seguros.idUsuarioSeg=usuarios.idUsuario WHERE idSeguro=${id}`);

    const seguroFound = seguroOne[0]
    return seguroFound

  }

  async findOneContenedor(numContenedor: string) {

    const existeContenedorUnoCarga = await this.segurosRepository.findOneBy({numContenedorUnoSeg:numContenedor});

    if(existeContenedorUnoCarga){
      return existeContenedorUnoCarga.fechaAltaSeg;
    }

    const existeContenedorDosCarga = await this.segurosRepository.findOneBy({numContenedorDosSeg:numContenedor});

    if(existeContenedorDosCarga){
      return existeContenedorDosCarga.fechaAltaSeg;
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
    return await this.registerBitacora(bitacora);
  }

  async addSolicitudCertificado(idSeguro: number, seguro: UpdateSegurosDto,idUsuarioReq:number) {

    const seguroFound=await this.segurosRepository.findOneBy({idSeguro:idSeguro});

    if(!seguroFound){
      throw new HttpException('El seguro no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    if(seguro.idCotizacionSeg!=0){
      const cotizacionFound = await this.cotizacionesRepository.findOneBy({idCotizacion:seguro.idCotizacionSeg})

      //CARGA
      if(cotizacionFound?.idTipoCotizacionCot==1){

        if(cotizacionFound?.cuotaSeguroCot!=seguro.cuotaAsignadaClienteSeg){
          seguro.idCotizacionSeg=0
        }else{
          //ACTUALIZAMOS EL ESTADO DE COTIZACION A PROCESADA
          await this.cotizacionesRepository.update(
            { 
              idCotizacion:seguro.idCotizacionSeg
            }, // Criterio: donde el ID esté en la lista userIds
            { idEstatusCot: 3} // Valores a actualizar
          )

        }

      //CONTENEDOR
      }else{

        if(cotizacionFound?.costoContenedorSecoCot!=seguro.costoPrimaCobradaSinIvaSeg && cotizacionFound?.costoContenedorRefrigeradoCot!=seguro.costoPrimaCobradaSinIvaSeg && cotizacionFound?.costoContenedorIsotanqueCot!=seguro.costoPrimaCobradaSinIvaSeg){
          seguro.idCotizacionSeg=0
        }else{
          //ACTUALIZAMOS EL ESTADO DE COTIZACION A PROCESADA
          await this.cotizacionesRepository.update(
            { 
              idCotizacion:seguro.idCotizacionSeg
            }, // Criterio: donde el ID esté en la lista userIds
            { idEstatusCot: 3} // Valores a actualizar
          )

        }

      }

    }

    //DEPENDIENTO EL TIPO DE SOLICITUD ES EL ESTADO QUE SE LE PONE AL CERTIFICADO
    const idEstatusCSVar = Number(seguroFound.idTipoSolicitudSeg)>2 ? 2 : 1

    const certificado = {
      idSeguroCS:idSeguro,
      idUsuarioCS:idUsuarioReq,
      idEstatusCS: idEstatusCSVar,
      certificadoUnoCS:seguroFound.numOperacionSafeLinkSeg,
      fechaSubioCertificadoCS:seguroFound.fechaCertificadoSeg
    }

    //GUARDAMOS EL CERTIFICADO DE SEGURO
    const certificadoNew= this.certificadoRepository.create(certificado);
    const certificadoSave=await this.certificadoRepository.save(certificadoNew);

    if(!certificadoSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    seguro.idCertificadoSeg=certificadoSave.idCertificadoSeguro

    const seguroUpdate=Object.assign(seguroFound,seguro);
    const seguroSave= await this.segurosRepository.save(seguroUpdate);

    if(!seguroSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'CERTIFICADOS SEGUROS',idAccionB:1,idRegistroB:certificadoSave.idCertificadoSeguro}
    await this.registerBitacora(bitacora);

    const certificadosFound= await this.certificadoRepository.query(`SELECT *,idTipoSolicitudSeg,cuotaAsignadaClienteSeg,nomUsuario FROM certificado_seguro LEFT JOIN seguros ON certificado_seguro.idSeguroCS=seguros.idSeguro LEFT JOIN usuarios ON certificado_seguro.idUsuarioCS=usuarios.idUsuario WHERE idSeguroCS=${idSeguro}`);

    return certificadosFound
    /* return certificadosFound.map(certificado => ({
      ...certificado,
      urlArchivoUnoCS:`${process.env.HOST_BACKEND}${certificado.urlArchivoUnoCS}`
    })) */

  }

  async searchRangoComisiones(filter: SearchRangoComisiones) {

    const resultados: any[] = [];
    let registros

    for (const opcion of filter.opciones) {

      
      //COMISIONISTAS
      if(opcion.idTipo==1){
        const clientesFound=await this.comisionistaClienteRepository.findBy({idComisionistaCC:opcion.id});

        for (const cliente of clientesFound){

          registros = await this.segurosRepository.query(`SELECT idTipoSolicitudSeg,fechaAltaSeg,costoMercanciaMxnSeg,cuotaAsignadaClienteSeg,numOperacionSafeLinkSeg,numSeguridadSafeLinkSeg,idCliente,nomCliente,rfcC,idClienteBase,nomClienteBase,nomComisionista AS comisionista 
            FROM seguros LEFT JOIN clientes ON seguros.idClienteSeg=clientes.idCliente LEFT JOIN cliente_base ON seguros.idClienteBase=cliente_base.idClienteBase LEFT JOIN comisionista_cliente ON clientes.idCliente=comisionista_cliente.idClienteCC LEFT JOIN comisionistas ON comisionista_cliente.idComisionistaCC=comisionistas.idComisionista
              WHERE idClienteSeg = ?
              AND fechaAltaSeg >= ?
              AND fechaAltaSeg < DATE_ADD(?, INTERVAL 1 DAY)
          `, [
            cliente.idClienteCC,
            `${filter.fechaInicio} 00:00:00`,
            filter.fechaFin,
          ])

        }

      //DISTRIBUIDOR
      }else{
        const clientesFound=await this.distribuidorClienteRepository.findBy({idDistribuidorDC:opcion.id});
      }

      
      
      

      resultados.push(...registros); // Agrega todos los registros al arreglo
    }

    return resultados;
  }

  async fijarSeguro(idSeguro: number) {

    const seguroFound=await this.segurosRepository.findOneBy({idSeguro:idSeguro});

    if(!seguroFound){
      throw new HttpException('El seguro no existe', HttpStatus.NOT_FOUND);//codigo 404
    }
    
    let fijarSeguro
    if(seguroFound.fijarSeg==0){
      fijarSeguro=1
    }else{
      fijarSeguro=0
    }    

    //ACTUALIZAMOS EL DATO DE FIJAR O NO
    await this.segurosRepository.update(
      { 
        idSeguro:idSeguro
      }, // Criterio: donde el ID esté en la lista userIds
      { fijarSeg: fijarSeguro} // Valores a actualizar
    )

    return fijarSeguro;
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

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'seguroES',idAccionB:5,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  //REGISTRAR EN BITACORA
  registerBitacora(bitacora:RegisterBitacoraSeguroDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    return this.bitacoraRepository.save(newBitacora);
  }
}
