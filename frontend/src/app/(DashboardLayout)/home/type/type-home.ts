export interface tipoDataImagen {
  idImagen?:number;
  fileImagen?:File | null;
  urlImagen?:string;
  nomImagen?:string;
  acciones?: any;
}

export interface tipoDataPdf {
  idPdf?:number;
  filePdf?:File | null;
  urlPdf?:string;
  nomPdf?:string;
  acciones?: any;
}