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
  //SEG-17: 1 SI EL USUARIO AUN NO DEFINE SU CONTRASEÑA CON EL ENLACE DEL CORREO
  passwordPendienteU?:number | string
  contrasenaSafeLinkU?:string
  acciones?: any
}