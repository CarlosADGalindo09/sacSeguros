//AXIOS FUNCTIONS
import axios from 'axios';
import { format, parse, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

const getAxios = (url:any) => axios.get(url,{withCredentials:true})
.then((res) => {
    return res;
})
.catch(error => {
  return "error";
});


const postAxios = (url:string,arg:any) => axios.post(url,arg,{withCredentials:true})
.then((res) => {
return res.data;
})
.catch(error => {
  return "error";
});

const putAxios = (url:string,arg:any) => axios.put(url,arg,{withCredentials:true})
.then((res) => {
    return res.data;
})
.catch(error => {
  return "error";
});

const patchAxios = (url:string,arg:any) => axios.put(url,arg,{withCredentials:true})
.then((res) => {
    return res.data;
})
.catch(error => {
  return "error";
});

const deleteAxios = (url:string) => axios.delete(url,{withCredentials:true})
.then((res) => {
    return res.data;
})
.catch(error => {
  return "error";
})

const formatearComoPesos=(valor: number): string =>{
  const formateador = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2, // Muestra siempre dos decimales
  });
  return formateador.format(valor);
}

const formatearComoPesosTipoCambio=(valor: number): string =>{
  const formateador = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 4, // Muestra siempre 4 decimales
  });
  return formateador.format(valor);
}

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

export {getAxios,postAxios,putAxios,deleteAxios,patchAxios,formatearComoPesos,formatearComoPesosTipoCambio,formatToDate,formatToDateMysql,formatToTime,formatToDateTime,formatToDateTimeMysql}