import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateBeneficiariosDto } from './dto/create-beneficiarios.dto';
import { UpdateBeneficiariosDto } from './dto/update-beneficiarios.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { httpProveedor } from 'src/utils/http-proveedores';
import { Repository } from 'typeorm';
import { Beneficiarios } from './entities/beneficiarios.entity';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { Paises } from 'src/paises/entities/paises.entity';
import { CreateClientesDto } from 'src/clientes/dto/create-clientes.dto';
import { ClientesService } from 'src/clientes/clientes.service';
import { ClienteBaseService } from 'src/cliente-base/cliente-base.service';
import { GetTokenSafeLinkService } from 'src/utils/get-token-safelink.service';
import { ThrowErrorService } from 'src/utils/throw-error.service';
import { BitacoraService } from 'src/bitacora/bitacora.service';
import { mkdir, readFile, unlink, writeFile } from 'fs/promises';
import { basename, join } from 'path';

//FUERA DE /uploads (QUE ES PUBLICA): LAS CONSTANCIAS SOLO SE DESCARGAN CON SESION Y VALIDANDO EL CLIENTE
const DIRECTORIO_CONSTANCIAS = join(
  process.cwd(),
  'storage',
  'constancias-fiscales',
);

@Injectable()
export class BeneficiariosService {
  constructor(
    @InjectRepository(Beneficiarios)
    private beneficiariosRepository: Repository<Beneficiarios>,
    @InjectRepository(Usuarios) private usuarioRepository: Repository<Usuarios>,
    @InjectRepository(Paises) private paisRepository: Repository<Paises>,
    private readonly clienteService: ClientesService,
    private readonly clienteBaseService: ClienteBaseService,
    private readonly getTokenSafeLinkService: GetTokenSafeLinkService,
    private readonly throwErrorService: ThrowErrorService,
    private readonly bitacoraService: BitacoraService,
  ) {}

  async create(beneficiario: CreateBeneficiariosDto, idUsuarioReq: number) {
    const usuarioFound = await this.usuarioRepository.findOneBy({
      idUsuario: idUsuarioReq,
    });

    if (!usuarioFound) {
      throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
    }

    if (usuarioFound.idPerfilU === 3) {
      beneficiario.idClienteBaseB = usuarioFound.idEmpresaU;
    }

    //OBTENEMOS EL PAIS
    const paisFound = await this.paisRepository.findOneBy({
      idPais: beneficiario.idPaisB,
    });

    if (!paisFound) {
      throw new HttpException('Pais no encontrado', HttpStatus.NOT_FOUND);
    }

    //OBTENEMOS EL TOKEN DE SAFELINK
    const tokenSafelink =
      await this.getTokenSafeLinkService.getTokenSafeLink(usuarioFound);

    const addBeneficiarioSafeLink = {
      idNacionalidad: beneficiario.idPaisB,
      idPaisSat: beneficiario.idPaisB,
      nombre: beneficiario.nomBeneficiario,
      rfc: beneficiario.rfcB,
      clavePaisSat: paisFound.clavePais,
      paisSat: paisFound.nomPais,
      email: beneficiario.correoB,
      mySafeLink: process.env.ID_MY_SAFELINK,
      idCliente: process.env.ID_CLIENTE_SAFELINK,
      domicilio: {
        idEstado: beneficiario.idEstadoB,
        municipio: beneficiario.municipioB,
        codigoPostal: beneficiario.codigoPostalB,
        calle: beneficiario.calleB,
        numExt: beneficiario.numExteriorB,
        colonia: beneficiario.coloniaB,
        numInt: beneficiario.numInteriorB,
      },
    };

    let responseSafeLinkBeneficiario: any;
    try {
      //MANDAMOS DATOS PARA AGREGAR EL BENEFICIARIO
      responseSafeLinkBeneficiario = await httpProveedor.post(
        `${process.env.URL_API_SAFELINK}/genBeneficiario`,
        addBeneficiarioSafeLink,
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
        'Registrar datos del beneficiario',
        error,
        HttpStatus.UNAUTHORIZED,
      );
    }

    //MANDAMOS LOS DATOS DEL DEDUCIBLE
    await this.sendDeducibleSafelink(
      responseSafeLinkBeneficiario.data.data.id,
      true,
      tokenSafelink,
    );

    beneficiario.idBeneficiarioSafeLink =
      responseSafeLinkBeneficiario.data.data.id;

    //VERIFICAMOS SI EL CLIENTE BASE ES EL MISMO QUE EL BENEFICIARIO
    if (beneficiario.isCopyClienteBase) {
      const responseClienteBase = await this.clienteBaseService.create(
        { nomClienteBase: beneficiario.nomBeneficiario },
        usuarioFound.idUsuario,
      );

      beneficiario.idClienteBaseB = responseClienteBase.idClienteBase;
    }

    //VERIFICAMOS SI EL CLIENTE ES EL MISMO QUE EL BENEFICIARIO
    if (beneficiario.isCopyCliente) {
      const clienteNew: CreateClientesDto = {
        idClienteBaseC: Number(beneficiario.idClienteBaseB),
        nomCliente: beneficiario.nomBeneficiario,
        rfcC: beneficiario.rfcB,
        idRegimenFiscalC: Number(beneficiario.idRegimenFiscalC),
        idFormaPagoC: Number(beneficiario.idFormaPagoC),
        correoC: beneficiario.correoC,
        codigoPostalC: beneficiario.codigoPostalB,
        idPaisC: beneficiario.idPaisB,
        idEstadoC: beneficiario.idEstadoB,
        municipioC: beneficiario.municipioB,
        coloniaC: beneficiario.coloniaB,
        calleC: beneficiario.calleB,
        numExteriorC: beneficiario.numExteriorB,
        numInteriorC: beneficiario.numInteriorB,
        diasVencimientoC: Number(beneficiario.diasVencimientoC),
        cuotaAsignadaC: Number(beneficiario.cuotaAsignadaC),
        cuotaContenedorUnoC: Number(beneficiario.cuotaContenedorUnoC),
        cuotaContenedorDosC: Number(beneficiario.cuotaContenedorDosC),
        costoContenedorSecoSafeC: beneficiario.costoContenedorSecoSafeC || 0,
        costoContenedorRefrigeradoSafeC:
          beneficiario.costoContenedorRefrigeradoSafeC || 0,
        costoContenedorIsotanqueSafeC:
          beneficiario.costoContenedorIsotanqueSafeC || 0,
        costoMinimoSafelinkC: beneficiario.costoMinimoSafelinkC || 0,
        idUsuarioC: beneficiario.idUsuarioB,
        isDefaultC: true,
      };

      await this.clienteService.create(clienteNew, usuarioFound.idUsuario);
    }

    const beneficiarioNew = {
      idClienteBaseB: beneficiario.idClienteBaseB,
      nomBeneficiario: beneficiario.nomBeneficiario,
      rfcB: beneficiario.rfcB,
      correoB: beneficiario.correoB,
      codigoPostalB: beneficiario.codigoPostalB,
      idPaisB: beneficiario.idPaisB,
      idEstadoB: beneficiario.idEstadoB,
      municipioB: beneficiario.municipioB,
      coloniaB: beneficiario.coloniaB,
      calleB: beneficiario.calleB,
      numExteriorB: beneficiario.numExteriorB,
      numInteriorB: beneficiario.numInteriorB,
      idUsuarioB: beneficiario.idUsuarioB,
      idBeneficiarioSafeLink: beneficiario.idBeneficiarioSafeLink,
    };

    const beneficiarioCreate =
      this.beneficiariosRepository.create(beneficiarioNew);
    const beneficiarioSave =
      await this.beneficiariosRepository.save(beneficiarioCreate);

    if (!beneficiarioSave) {
      throw new HttpException(
        'Error al registrar el beneficiario',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'BENEFICIARIOS',
      idAccionB: 1,
      idRegistroB: beneficiarioSave.idBeneficiario,
    };

    return this.bitacoraService.registerBitacora(bitacora);
  }

  findAll() {
    return this.beneficiariosRepository.query(
      'SELECT *,nomClienteBase,nomPais,nomEstado FROM beneficiarios INNER JOIN cliente_base ON beneficiarios.idClienteBaseB=cliente_base.idClienteBase LEFT JOIN paises ON beneficiarios.idPaisB=paises.idPais INNER JOIN estados ON beneficiarios.idEstadoB=estados.idEstado WHERE idEstatusB=1',
    );
  }

  async findAllId(idUsuario: number) {
    const usuarioFound = await this.usuarioRepository.findOneBy({
      idUsuario: idUsuario,
    });

    if (!usuarioFound) {
      throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
    }

    return this.beneficiariosRepository.query(
      `SELECT *,nomClienteBase,nomPais,nomEstado FROM beneficiarios INNER JOIN cliente_base ON beneficiarios.idClienteBaseB=cliente_base.idClienteBase LEFT JOIN paises ON beneficiarios.idPaisB=paises.idPais INNER JOIN estados ON beneficiarios.idEstadoB=estados.idEstado WHERE idEstatusB=1 AND idClienteBaseB=?`,
      [usuarioFound.idEmpresaU],
    );
  }

  async deducibleSafelink(idBeneficiario: number, idUsuarioReq: number) {
    const beneficiarioFound = await this.beneficiariosRepository.findOneBy({
      idBeneficiario: idBeneficiario,
    });

    if (!beneficiarioFound) {
      throw new HttpException(
        'Beneficiario no encontrado',
        HttpStatus.NOT_FOUND,
      );
    }

    const usuarioFound = await this.usuarioRepository.findOneBy({
      idUsuario: idUsuarioReq,
    });

    if (!usuarioFound) {
      throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
    }

    //OBTENEMOS EL TOKEN DE SAFELINK
    const tokenSafelink =
      await this.getTokenSafeLinkService.getTokenSafeLink(usuarioFound);

    //MANDAMOS LOS DATOS DEL DEDUCIBLE
    await this.sendDeducibleSafelink(
      beneficiarioFound.idBeneficiarioSafeLink,
      !beneficiarioFound.isDeducibleSafelink,
      tokenSafelink,
    );

    //ACTUALIZAMOS EL REGISTRO
    const beneficiarioUpdate = await this.beneficiariosRepository.update(
      {
        idBeneficiario: beneficiarioFound.idBeneficiario,
      }, // Criterio: donde el ID esté en la lista userIds
      {
        isDeducibleSafelink: !beneficiarioFound.isDeducibleSafelink,
      }, // Valores a actualizar
    );

    return !beneficiarioFound.isDeducibleSafelink;
  }

  /* async findAllIdSeguros(idClienteBase: number) {
    return this.beneficiariosRepository.query(`SELECT *,nomClienteBase,nomPais,nomEstado FROM beneficiarios INNER JOIN cliente_base ON beneficiarios.idClienteBaseB=cliente_base.idClienteBase LEFT JOIN paises ON beneficiarios.idPaisB=paises.idPais INNER JOIN estados ON beneficiarios.idEstadoB=estados.idEstado WHERE idEstatusB=1 AND idClienteBaseB=?`, [idClienteBase]);
  } */

  async update(
    id: number,
    beneficiario: UpdateBeneficiariosDto,
    idUsuarioReq: number,
  ) {
    const usuarioFound = await this.usuarioRepository.findOneBy({
      idUsuario: idUsuarioReq,
    });

    if (!usuarioFound) {
      throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
    }

    if (usuarioFound.idPerfilU === 3) {
      beneficiario.idClienteBaseB = usuarioFound.idEmpresaU;
    }

    //OBTENEMOS EL TOKEN DE SAFELINK
    const tokenSafelink =
      await this.getTokenSafeLinkService.getTokenSafeLink(usuarioFound);

    const beneficiarioFound = await this.beneficiariosRepository.findOne({
      where: {
        idBeneficiario: id,
        idEstatusB: 1,
      },
    });

    if (!beneficiarioFound) {
      throw new HttpException(
        'El beneficiario no existe',
        HttpStatus.NOT_FOUND,
      ); //codigo 404
    }

    const updateBeneficiarioSafeLink = {
      email: beneficiario.correoB,
      mySafeLink: process.env.ID_MY_SAFELINK,
      domicilio: {
        idEstado: beneficiario.idEstadoB,
        municipio: beneficiario.municipioB,
        codigoPostal: beneficiario.codigoPostalB,
        calle: beneficiario.calleB,
        numExt: beneficiario.numExteriorB,
        colonia: beneficiario.coloniaB,
        numInt: beneficiario.numInteriorB,
      },
    };

    try {
      //MANDAMOS DATOS PARA EDITAR EL BENEFICIARIO
      await httpProveedor.put(
        `${process.env.URL_API_SAFELINK}/updateBeneficiario/${beneficiarioFound.idBeneficiarioSafeLink}`,
        updateBeneficiarioSafeLink,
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
        'Actualizar datos del beneficiario',
        error,
        HttpStatus.UNAUTHORIZED,
      );
    }

    const beneficiarioUpdate = Object.assign(beneficiarioFound, beneficiario);
    const beneficiarioSave =
      await this.beneficiariosRepository.save(beneficiarioUpdate);

    if (!beneficiarioSave) {
      throw new HttpException(
        'Error al actualizar el beneficiario',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'BENEFICIARIOS',
      idAccionB: 2,
      idRegistroB: id,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }

  async remove(id: number, idUsuarioReq: number) {
    const usuarioFound = await this.usuarioRepository.findOneBy({
      idUsuario: idUsuarioReq,
    });

    if (!usuarioFound) {
      throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
    }

    //OBTENEMOS EL TOKEN DE SAFELINK
    const tokenSafelink =
      await this.getTokenSafeLinkService.getTokenSafeLink(usuarioFound);

    const beneficiarioFound = await this.beneficiariosRepository.findOne({
      where: {
        idBeneficiario: id,
        idEstatusB: 1,
      },
    });

    if (!beneficiarioFound) {
      throw new HttpException(
        'El beneficiario no existe',
        HttpStatus.NOT_FOUND,
      ); //codigo 404
    }

    try {
      //MANDAMOS DATOS PARA EDITAR EL BENEFICIARIO
      await httpProveedor.delete(
        `${process.env.URL_API_SAFELINK}/deleteBeneficiario/${beneficiarioFound.idBeneficiarioSafeLink}`,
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
        'Eliminar el beneficiario',
        error,
        HttpStatus.UNAUTHORIZED,
      );
    }

    const beneficiarioSave = await this.beneficiariosRepository.query(
      `UPDATE beneficiarios SET idEstatusB=0 WHERE idBeneficiario=?`,
      [id],
    );

    if (!beneficiarioSave) {
      throw new HttpException(
        'Error al eliminar',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'BENEFICIARIOS',
      idAccionB: 5,
      idRegistroB: id,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }

  //EL PERSONAL DEL CLIENTE (PERFIL 3) SOLO PUEDE USAR LOS BENEFICIARIOS DE SU CLIENTE BASE
  private async getBeneficiarioPermitido(
    idBeneficiario: number,
    idUsuarioReq: number,
  ) {
    const [usuarioFound, beneficiarioFound] = await Promise.all([
      this.usuarioRepository.findOneBy({ idUsuario: idUsuarioReq }),
      this.beneficiariosRepository.findOneBy({ idBeneficiario, idEstatusB: 1 }),
    ]);

    if (!usuarioFound) {
      throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
    }

    if (!beneficiarioFound) {
      throw new HttpException(
        'El beneficiario no existe',
        HttpStatus.NOT_FOUND,
      );
    }

    if (
      usuarioFound.idPerfilU === 3 &&
      beneficiarioFound.idClienteBaseB !== usuarioFound.idEmpresaU
    ) {
      throw new HttpException(
        'No tienes acceso a este beneficiario',
        HttpStatus.FORBIDDEN,
      );
    }

    return beneficiarioFound;
  }

  //GUARDA (O REEMPLAZA) EL PDF DE LA CONSTANCIA DE SITUACION FISCAL DEL BENEFICIARIO
  async guardarConstancia(
    idBeneficiario: number,
    archivo: Buffer,
    idUsuarioReq: number,
  ) {
    const beneficiarioFound = await this.getBeneficiarioPermitido(
      idBeneficiario,
      idUsuarioReq,
    );

    const nombreArchivo = `csf-${idBeneficiario}-${Date.now()}.pdf`;
    await mkdir(DIRECTORIO_CONSTANCIAS, { recursive: true });
    await writeFile(join(DIRECTORIO_CONSTANCIAS, nombreArchivo), archivo);

    const constanciaAnterior = beneficiarioFound.constanciaFiscalB;

    await this.beneficiariosRepository.update(
      { idBeneficiario },
      { constanciaFiscalB: nombreArchivo },
    );

    //LA CONSTANCIA ANTERIOR YA NO SE NECESITA
    if (constanciaAnterior) {
      await unlink(
        join(DIRECTORIO_CONSTANCIAS, basename(constanciaAnterior)),
      ).catch(() => undefined);
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'BENEFICIARIOS',
      idAccionB: 2,
      idRegistroB: idBeneficiario,
    };
    await this.bitacoraService.registerBitacora(bitacora);

    return { constanciaFiscalB: nombreArchivo };
  }

  async getConstancia(idBeneficiario: number, idUsuarioReq: number) {
    const beneficiarioFound = await this.getBeneficiarioPermitido(
      idBeneficiario,
      idUsuarioReq,
    );

    if (!beneficiarioFound.constanciaFiscalB) {
      throw new HttpException(
        'El beneficiario no tiene constancia de situación fiscal',
        HttpStatus.NOT_FOUND,
      );
    }

    try {
      const buffer = await readFile(
        join(
          DIRECTORIO_CONSTANCIAS,
          basename(beneficiarioFound.constanciaFiscalB),
        ),
      );
      return { nombre: `CSF-${beneficiarioFound.rfcB}.pdf`, buffer };
    } catch {
      throw new HttpException(
        'No se encontró el archivo de la constancia, vuelve a subirla',
        HttpStatus.NOT_FOUND,
      );
    }
  }

  async sendDeducibleSafelink(
    idBeneficiarioSafelink: number,
    deducible: boolean,
    tokenSafelink: string,
  ) {
    const deducibleSafeLink = {
      deducible: deducible,
    };

    try {
      //MANDAMOS SI ESTE BENEFICIARIO VA A TENER DEDUCIBLE EN TRUE O FALSE
      await httpProveedor.post(
        `${process.env.URL_API_SAFELINK}/updateBeneficiarioDeducible/${idBeneficiarioSafelink}`,
        deducibleSafeLink,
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
        'Registrar datos del beneficiario',
        error,
        HttpStatus.UNAUTHORIZED,
      );
    }
  }
}
