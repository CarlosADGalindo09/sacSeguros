export interface tipoDataRol {
  idPerfil: number;
  nomPerfil: string;
  descripcionPerfil: string | null;
  permisosPerfil: string[] | null;
  esSistemaPerfil: boolean;
  idEstatusPerfil: number;
}

export interface tipoDataModulo {
  clave: string;
  nombre: string;
  grupo: string;
}

export interface tipoFormRol {
  nomPerfil: string;
  descripcionPerfil: string;
  permisosPerfil: string[];
}
