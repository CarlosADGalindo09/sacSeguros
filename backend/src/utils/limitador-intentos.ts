import { HttpException, HttpStatus } from '@nestjs/common';

//SEG-10: LIMITE DE INTENTOS EN INICIO DE SESION Y RECUPERACION DE CONTRASEÑA, SIN LIBRERIAS NUEVAS.
//VIVE EN MEMORIA DEL PROCESO: SE REINICIA AL REINICIAR EL BACKEND Y NO SE COMPARTE ENTRE INSTANCIAS. CON UNA SOLA
//INSTANCIA (COMO HOY) ES SUFICIENTE; CON VARIAS HABRIA QUE LLEVARLO A REDIS O A NGINX (limit_req).

type Regla = { maximo: number; ventanaMs: number };

const MINUTO = 60_000;

//FALLOS DE INICIO DE SESION POR CORREO Y POR IP, Y PETICIONES DE RECUPERACION POR IP
export const REGLAS = {
  loginCorreo: { maximo: 10, ventanaMs: 15 * MINUTO },
  loginIp: { maximo: 30, ventanaMs: 15 * MINUTO },
  recuperacionIp: { maximo: 20, ventanaMs: 15 * MINUTO },
} satisfies Record<string, Regla>;

const MAXIMO_LLAVES = 50_000;

export class LimitadorIntentos {
  private readonly registros = new Map<string, number[]>();

  //MOMENTOS DENTRO DE LA VENTANA (SE DESCARTAN LOS VIEJOS)
  private vigentes(llave: string, regla: Regla, ahora: number) {
    const lista = (this.registros.get(llave) ?? []).filter(
      (momento) => ahora - momento < regla.ventanaMs,
    );
    if (lista.length) this.registros.set(llave, lista);
    else this.registros.delete(llave);
    return lista;
  }

  //RESPONDE 429 SI LA LLAVE YA ALCANZO EL MAXIMO, INDICANDO CUANTOS MINUTOS FALTAN
  revisar(llave: string, regla: Regla, ahora = Date.now()) {
    const lista = this.vigentes(llave, regla, ahora);
    if (lista.length >= regla.maximo) {
      const minutos = Math.max(
        1,
        Math.ceil((lista[0] + regla.ventanaMs - ahora) / MINUTO),
      );
      throw new HttpException(
        `Demasiados intentos. Espera ${minutos} minuto(s) antes de volver a intentarlo`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  registrar(llave: string, regla: Regla, ahora = Date.now()) {
    const lista = this.vigentes(llave, regla, ahora);
    lista.push(ahora);
    this.registros.set(llave, lista);

    //TOPE DE MEMORIA: SI SE LLENA, SE OLVIDAN LAS LLAVES MAS VIEJAS
    if (this.registros.size > MAXIMO_LLAVES) {
      for (const vieja of this.registros.keys()) {
        this.registros.delete(vieja);
        if (this.registros.size <= MAXIMO_LLAVES) break;
      }
    }
  }

  limpiar(llave: string) {
    this.registros.delete(llave);
  }

  limpiarTodo() {
    this.registros.clear();
  }
}

//UNA SOLA INSTANCIA PARA TODO EL PROCESO
export const limitadorIntentos = new LimitadorIntentos();

export const llaveCorreo = (correo: unknown) =>
  `login-correo:${String(correo ?? '')
    .trim()
    .toLowerCase()}`;
export const llaveIp = (tipo: string, ip: string | undefined) =>
  `${tipo}-ip:${ip ?? 'desconocida'}`;
