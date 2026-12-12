import { ErrorParaUsuario } from '../../utils/error-para-usuario';
import { Seguros } from '../entities/seguros.entity';

//REGLAS PARA SABER QUE ARCHIVO DE TERMINOS Y CONDICIONES (TYC) SE ENVIA JUNTO CON EL CERTIFICADO.
//SE REVISAN EN ESTE ORDEN Y SE USA LA PRIMERA QUE SE CUMPLA:
//  1. CONTENEDOR                                            -> HDI
//  2. CARGA ESTANDAR DE PLANTAS VIVAS                       -> CHUBB
//  3. CARGA CON BENEFICIARIO DE OTRO PAIS                   -> AXA (AIG EXIGE NACIONALIDAD MEXICANA)
//  4. CARGA ESTANDAR DE COBRE, FARMACEUTICOS, ELECTRONICOS
//     O MERCANCIA SENSIBLE A ROBO                           -> AIG (SIN IMPORTAR EL MONTO)
//  5. EL RESTO DE LA CARGA, SEGUN EL LIMITE DEL COMODITY    -> AIG HASTA EL LIMITE, AXA ARRIBA DEL LIMITE

export const TIPO_CONTENEDOR = 18018;
export const TIPO_CARGA_ESTANDAR = 17980;
export const TIPO_CARGA_DEDUCIBLE_CERO = 18013;

//ID DE MEXICO EN LA TABLA PAISES
const ID_PAIS_MEXICO = 92;

//LOS IDS DE COMODITIES SON LOS MISMOS QUE USA SAFELINK
const COMODITY_PLANTAS_VIVAS = 1653;

//LIMITES EN DOLARES PARA AIG
const LIMITE_USD_GENERAL = 200000;
const LIMITE_USD_HARINA_PESCADO = 250000;
const LIMITE_USD_PERECEDEROS = 500000;

const COMODITY_HARINA_PESCADO = 1603;

//PESCADOS Y MARISCOS / ALIMENTOS FRESCOS Y/O PERECEDEROS
const COMODITIES_PERECEDEROS = new Set([
    1626, //MARISCOS Y/O PESCADOS CONGELADOS
    1627, //MARISCOS Y/O PESCADOS REFRIGERADOS
    1528, //ALIMENTOS PARA HUMANOS CONGELADOS
    1529, //ALIMENTOS PARA HUMANOS FRESCOS O ENLATADOS
    1530, //ALIMENTOS PARA HUMANOS REFRIGERADOS
    1555, //CARNES CONGELADAS
    1556, //CARNES FRESCAS (REFRIGERADAS)
    1593, //FRUTAS FRESCAS
    1680, //VERDURAS Y/O TUBERCULOS
    1605, //HUEVO
    1614, //LECHE FRESCA
    1574, //CREMA (LACTEO)
    1667, //QUESOS
    1683, //YOGURT
]);

//MERCANCIAS QUE EN CARGA ESTANDAR SIEMPRE LLEVAN EL TYC DE AIG
const COMODITIES_ESTANDAR_AIG = new Set([
    1567, //COBRE (EN CUALQUIER PRESENTACION)

    //FARMACEUTICOS
    1631, //MEDICAMENTOS DE PATENTE
    1632, //MEDICAMENTOS EN GENERAL (NO DE PATENTE)

    //EQUIPOS ELECTRONICOS DE CONSUMO
    1554, //CAMARAS FOTOGRAFICAS Y/O DE VIDEO
    1577, //DESKTOPS
    1578, //DRONES
    1580, //EQUIPO DE AUDIO
    1582, //EQUIPO DE VIDEO
    1611, //LAPTOPS
    1673, //TABLETAS ELECTRONICAS
    1676, //TELEFONOS FIJOS
    1677, //TELEVISORES/PANTALLAS
    1681, //VIDEOJUEGOS/CONSOLAS
    1696, //MICROPROCESADORES

    //SENSIBLES A ROBO
    1525, //ABARROTES
    1563, //CERVEZA, VINOS Y/O LICORES
    1527, //ACERO (EN CUALQUIER PRESENTACION)
    1531, //ALUMINIO (EN CUALQUIER PRESENTACION)
    1617, //LINEA BLANCA/ELECTRODOMESTICOS
    1629, //MATERIAL DE CONSTRUCCION
    1669, //ROPA
    1675, //TELAS Y/O TEJIDOS
    1674, //TAPETES Y/O ALFOMBRAS
    1604, //HILOS, HILAZAS, LISTONES Y/O ESTAMBRES
    1595, //GORRAS Y/O SOMBREROS
    1553, //CALZADO
    1549, //BOLSOS Y/O CARTERAS
    1615, //LENTES, ANTEOJOS, GAFAS Y/O SUS ACCESORIOS
]);

export interface TerminosCondiciones {
    archivo: string; //NOMBRE EN public/files
    nombre: string;  //NOMBRE CON EL QUE LE LLEGA AL CLIENTE
}

export const TYC_HDI: TerminosCondiciones = {
    archivo: 'DO-SL-RC-28-1_tyc_hdi.pdf',
    nombre: 'DO-SL-RC-28-1 TYC HDI CONTENEDOR CF.pdf',
};
export const TYC_CHUBB: TerminosCondiciones = {
    archivo: 'DO-SL-RC-03_tyc_chubb.pdf',
    nombre: 'DO-SL-RC-03 TYC CHUBB CARGA CF.pdf',
};
export const TYC_AXA: TerminosCondiciones = {
    archivo: 'DO-SL-RC-40_tyc_axa.pdf',
    nombre: 'DO-SL-RC-40 TYC AXA CARGA SF.pdf',
};
export const TYC_AIG: TerminosCondiciones = {
    archivo: 'DO-SL-RC-36-1_tyc_aig_sf.pdf',
    nombre: 'DO-SL-RC-36-1 TYC AIG CARGA SF.pdf',
};

//idPaisB ES EL PAIS DEL BENEFICIARIO (TABLA BENEFICIARIOS)
export type SeguroTyc = Pick<Seguros, 'idTipoSolicitudSeg' | 'idComoditySeg' | 'costoMercanciaMxnSeg' | 'tipoCambioMxnSeg'>
    & { idPaisB?: number | null };

const getLimiteUsd = (idComodity: number): number => {
    if (idComodity === COMODITY_HARINA_PESCADO) return LIMITE_USD_HARINA_PESCADO;
    if (COMODITIES_PERECEDEROS.has(idComodity)) return LIMITE_USD_PERECEDEROS;
    return LIMITE_USD_GENERAL;
};

export const getTerminosCondiciones = (seguro: SeguroTyc): TerminosCondiciones => {
    const idTipo = Number(seguro.idTipoSolicitudSeg);
    const idComodity = Number(seguro.idComoditySeg);
    const idPais = Number(seguro.idPaisB);

    if (idTipo === TIPO_CONTENEDOR) return TYC_HDI;

    if (idTipo !== TIPO_CARGA_ESTANDAR && idTipo !== TIPO_CARGA_DEDUCIBLE_CERO) {
        throw new ErrorParaUsuario(`No hay términos y condiciones para el tipo de solicitud ${seguro.idTipoSolicitudSeg}`);
    }

    if (idTipo === TIPO_CARGA_ESTANDAR && idComodity === COMODITY_PLANTAS_VIVAS) return TYC_CHUBB;

    if (idPais > 0 && idPais !== ID_PAIS_MEXICO) return TYC_AXA;

    if (idTipo === TIPO_CARGA_ESTANDAR && COMODITIES_ESTANDAR_AIG.has(idComodity)) return TYC_AIG;

    //SE USA EL TIPO DE CAMBIO DE SAFELINK GUARDADO EN EL SEGURO (NO EL DEL DIA DEL ENVIO) PORQUE ES CON EL QUE SE
    //CALCULO costoMercanciaMxnSeg; ASI EL TYC NO CAMBIA SI EL CERTIFICADO SE REENVIA OTRO DIA
    const tipoCambio = Number(seguro.tipoCambioMxnSeg);
    const costoMxn = Number(seguro.costoMercanciaMxnSeg);
    if (!(tipoCambio > 0) || !(costoMxn > 0)) {
        throw new ErrorParaUsuario('El seguro no tiene tipo de cambio o costo de mercancía para determinar los términos y condiciones');
    }

    //SE REDONDEA A CENTAVOS IGUAL QUE costoMercanciaMxnSeg EN LA BASE DE DATOS
    const limiteMxn = Math.round(getLimiteUsd(idComodity) * tipoCambio * 100) / 100;

    return costoMxn <= limiteMxn ? TYC_AIG : TYC_AXA;
};
