export interface tipoDataBitacora {
  idBitacora?: number;
  idUsuarioB?: number;
  nomUsuario?: string | null;
  correoU?: string | null;
  nomTablaB?: string;
  idAccionB?: number;
  nomConceptoBitacora?: string | null;
  idRegistroB?: number;
  //AAAA-MM-DD
  fechaB?: string;
  horaB?: string;
  //LOS SIGUIENTES SON NULOS EN LOS REGISTROS ANTERIORES A LA BITACORA DETALLADA
  descripcionB?: string | null;
  //JSON CON LOS DATOS ENVIADOS
  detalleB?: string | null;
  ipB?: string | null;
  navegadorB?: string | null;
  rutaB?: string | null;
  //EXITO O ERROR
  resultadoB?: string | null;
  acciones?: any;
}
