//MISMA REGLA QUE EL BACKEND (backend/src/usuarios/dto/password.rules.ts)
export const LONGITUD_MINIMA_PASSWORD = 8;
//SEG-22: ANTES 15
export const LONGITUD_MAXIMA_PASSWORD = 64;

export const REQUISITOS_PASSWORD: { texto: string; cumple: (password: string) => boolean }[] = [
  { texto: `De ${LONGITUD_MINIMA_PASSWORD} a ${LONGITUD_MAXIMA_PASSWORD} caracteres`, cumple: (p) => p.length >= LONGITUD_MINIMA_PASSWORD && p.length <= LONGITUD_MAXIMA_PASSWORD },
  { texto: "Una letra mayúscula", cumple: (p) => /[A-ZÑ]/.test(p) },
  { texto: "Un número", cumple: (p) => /\d/.test(p) },
  { texto: "Un carácter especial (ej. ! @ # $ % & *)", cumple: (p) => /[^A-Za-zÑñ0-9\s]/.test(p) },
  { texto: "Sin espacios", cumple: (p) => p.length > 0 && !/\s/.test(p) },
];

//REGRESA EL MENSAJE DE ERROR O null SI LA CONTRASEÑA CUMPLE TODO
export const validarPassword = (password: string): string | null => {
  const faltantes = REQUISITOS_PASSWORD.filter((requisito) => !requisito.cumple(password));
  return faltantes.length ? `La contraseña debe tener: ${faltantes.map((r) => r.texto.toLowerCase()).join(", ")}` : null;
};

const MAYUSCULAS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const MINUSCULAS = "abcdefghijkmnpqrstuvwxyz";
const NUMEROS = "23456789";
const ESPECIALES = "!@#$%&*?";

//CONTRASEÑA ALEATORIA QUE CUMPLE LA REGLA (WEB CRYPTO DEL NAVEGADOR)
export const generarPasswordSegura = (longitud = 12): string => {
  const azar = (cantidad: number) => Array.from(window.crypto.getRandomValues(new Uint32Array(cantidad)));
  const todos = MAYUSCULAS + MINUSCULAS + NUMEROS + ESPECIALES;
  const [a, b, c, d, ...resto] = azar(longitud);

  const caracteres = [
    MAYUSCULAS[a % MAYUSCULAS.length],
    NUMEROS[b % NUMEROS.length],
    ESPECIALES[c % ESPECIALES.length],
    MINUSCULAS[d % MINUSCULAS.length],
    ...resto.map((valor) => todos[valor % todos.length]),
  ];

  //SE REVUELVEN PARA QUE LOS OBLIGATORIOS NO QUEDEN SIEMPRE AL INICIO
  const orden = azar(caracteres.length);
  for (let i = caracteres.length - 1; i > 0; i--) {
    const j = orden[i] % (i + 1);
    [caracteres[i], caracteres[j]] = [caracteres[j], caracteres[i]];
  }

  return caracteres.join("");
};
