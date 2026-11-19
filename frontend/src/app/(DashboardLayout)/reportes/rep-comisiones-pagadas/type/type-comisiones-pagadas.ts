import { tipoBeneficiarioComision } from "../../rep-comisiones-pagar/type/type-comisiones-pagar";

//COMISION YA PAGADA CON LOS DATOS DEL MOMENTO DEL PAGO
export interface tipoDataComisionPagada {
  idComisionPagada: number;
  idSeguro: number;
  tipo: tipoBeneficiarioComision;
  idBeneficiario: number;
  nombre: string;
  comision: number;
  nomCliente: string;
  rfcC: string;
  nomClienteBase: string | null;
  idTipoSolicitudSeg: number;
  tipoSolicitud: string;
  tipoContenedor: string | null;
  numOperacionSafelinkSeg: string | null;
  numSeguridadSafelinkSeg: string | null;
  //AAAA-MM-DD HH:MM:SS
  fechaCertificado: string;
  subtotalClienteSeg: number;
  subtotalProveedorSeg: number;
  //AAAA-MM-DD HH:MM:SS
  fechaPago: string;
  nomUsuario: string | null;
}

export interface tipoDataReporteComisionesPagadas {
  resumen: {
    totalRegistros: number;
    totalComisiones: number;
    totalBeneficiarios: number;
  };
  pagos: tipoDataComisionPagada[];
}
