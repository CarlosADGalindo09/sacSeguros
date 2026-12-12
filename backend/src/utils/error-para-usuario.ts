//SEG-20: ERROR CUYO TEXTO SE ESCRIBIO PARA EL USUARIO Y SE PUEDE MOSTRAR. CUALQUIER OTRO Error (DE JAVASCRIPT, DE LA BASE O
//DE UNA LIBRERIA) PUEDE TRAER DETALLES INTERNOS: ThrowErrorService LO SUSTITUYE POR UN MENSAJE GENERICO Y LO DEJA EN EL REGISTRO
export class ErrorParaUsuario extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = 'ErrorParaUsuario';
  }
}
