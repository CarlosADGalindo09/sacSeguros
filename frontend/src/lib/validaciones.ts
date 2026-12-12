//VAL-06: MISMO FORMATO DE RFC QUE EL BACKEND (backend/src/utils/validadores.ts, PATRON_RFC)
export const PATRON_RFC = /^[A-ZÑ&]{3,4}\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])[A-Z\d]{3}$/;

export const esRfcValido = (rfc: string) => PATRON_RFC.test(rfc.trim().toUpperCase());

export const MENSAJE_RFC_INVALIDO = "El RFC no tiene un formato válido (ejemplo: ABC010101AB1 o ABCD010101AB1)";
