export interface tipoDataUsuario {
  idUsuario?: number
  nomUsuario?:string
  correoU?:string
  passwordU?:string
  idPerfilU?: number | null
  nomPerfil?:string
  idEmpresaU?:number | null
  nomCliente?:string
  idEstatusU?:number
  primeraVezU?:number
  contrasenaSafeLinkU?:string
  acciones?: any
}