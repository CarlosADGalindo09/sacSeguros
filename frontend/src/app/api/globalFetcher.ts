//FUNCIONES DE FORMATO. LAS PETICIONES HTTP Y EL MANEJO DE ERRORES ESTAN EN @/lib/http
import { format, parseISO } from 'date-fns';

//LOS FORMATEADORES SE CREAN UNA SOLA VEZ; CREARLOS EN CADA LLAMADA ES COSTOSO EN TABLAS CON MUCHAS FILAS
const formateadorPesos = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  minimumFractionDigits: 2, // Muestra siempre dos decimales
});

const formateadorPesosTipoCambio = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  minimumFractionDigits: 4, // Muestra siempre 4 decimales
});

const formatearComoPesos=(valor: number): string => formateadorPesos.format(valor);

const formatearComoPesosTipoCambio=(valor: number): string => formateadorPesosTipoCambio.format(valor);

const formatToDate=(dateString:any)=>{
  try {
    /* const date = parse(dateString, 'yyyy-MM-dd', new Date());
    return format(date, 'dd/MM/yyyy'); */
    return format(parseISO(dateString), 'dd/MM/yyyy');
    /* const date= new Date(dateString);
    return format(date,'dd/MM/yyyy',{locale:es}); */
  } catch (error) {
    return 'Fechainvalida';
  }
}

const formatToDateMysql=(dateString:any)=>{
  try {
    const date= new Date(dateString);
    return format(date,'yyyy-MM-dd');
  } catch (error) {
    return 'Fechainvalida';
  }
}

const formatToTime=(dateString:any)=>{
  try {
    const date= new Date(dateString);
    return format(date,'HH:mm:ss');
  } catch (error) {
    return 'Horainvalida';
  }
}

const formatToDateTime=(dateString:any)=>{
  try {
    const date= new Date(dateString);
    return format(date,'dd/MM/yyyy HH:mm:ss');
  } catch (error) {
    return 'Fechainvalida';
  }
}

const formatToDateTimeMysql=(dateString:any)=>{
  try {
    const date= new Date(dateString);
    return format(date,'yyyy-MM-dd HH:mm:ss');
  } catch (error) {
    return 'Fechainvalida';
  }
}

export {formatearComoPesos,formatearComoPesosTipoCambio,formatToDate,formatToDateMysql,formatToTime,formatToDateTime,formatToDateTimeMysql}