"use client";
import { useEffect } from "react";

const CLASES_RESALTADO = ["ring-2", "ring-red-400", "ring-offset-1"];

const esVisible = (elemento: HTMLElement) =>
  elemento.getClientRects().length > 0 && getComputedStyle(elemento).visibility !== "hidden";

//BUSCA EL CAMPO POR id Y SI NO POR name. SE PREFIERE EL VISIBLE: LOS Combobox DE HEADLESS UI GENERAN UN
//input type="hidden" CON EL MISMO name Y ALGUNOS CAMPOS SE REPITEN EN SECCIONES OCULTAS
const buscarCampo = (campo: string): HTMLElement | null => {
  const candidatos = [
    document.getElementById(campo),
    ...Array.from(document.querySelectorAll<HTMLElement>(`[name="${CSS.escape(campo)}"]`)),
  ].filter((elemento): elemento is HTMLElement => !!elemento);

  return candidatos.find(esVisible) ?? null;
};

/**
 * CUANDO CAMBIAN LOS ERRORES DE UN FORMULARIO, LLEVA EL FOCO AL PRIMER CAMPO CON ERROR, LO CENTRA EN PANTALLA
 * Y LO RESALTA UN MOMENTO PARA QUE SE CORRIJA.
 * - errores: OBJETO { campo: mensaje } EN EL ORDEN DEL FORMULARIO. LA CLAVE "nomClienteErr" SE BUSCA COMO id/name "nomCliente".
 * - campos: OPCIONAL, PARA CUANDO EL id DEL CAMPO NO COINCIDE CON LA CLAVE DEL ERROR ({ nomUsuarioErr: "nombreUsuario" }).
 */
export function useEnfocarError(errores: object | null | undefined, campos?: Record<string, string>) {
  useEffect(() => {
    if (!errores) return;

    const primera = Object.entries(errores as Record<string, unknown>).find(([, mensaje]) => !!String(mensaje ?? "").trim());
    if (!primera) return;

    const [clave] = primera;
    const campo = campos?.[clave] ?? clave.replace(/Err$/, "");

    let elemento: HTMLElement | null = null;
    let enfocar: ReturnType<typeof setTimeout>;
    let quitarResaltado: ReturnType<typeof setTimeout>;

    //SE ESPERA UN FRAME: EL ERROR PUEDE MOSTRAR UNA SECCION QUE AUN NO ESTA EN EL DOM
    const frame = requestAnimationFrame(() => {
      elemento = buscarCampo(campo);
      if (!elemento) return;
      const actual = elemento;

      actual.scrollIntoView({ behavior: "smooth", block: "center" });

      //EL FOCO DESPUES DEL SCROLL: SI SE DA ANTES, ALGUNOS NAVEGADORES CANCELAN EL DESPLAZAMIENTO SUAVE
      enfocar = setTimeout(() => {
        actual.focus({ preventScroll: true });
        actual.classList.add(...CLASES_RESALTADO);
      }, 300);
      quitarResaltado = setTimeout(() => actual.classList.remove(...CLASES_RESALTADO), 2500);
    });

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(enfocar);
      clearTimeout(quitarResaltado);
      (elemento as HTMLElement | null)?.classList.remove(...CLASES_RESALTADO);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [errores]);
}
