"use client";
import React, { useEffect, useMemo, useState } from "react";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Alert, Badge, Button, Modal, Tabs, Textarea, TextInput } from "flowbite-react";
import {
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconEdit,
  IconInfoCircle,
  IconPlus,
  IconSquareX,
} from "@tabler/icons-react";
import TitleIconCard from "@/app/components/shared/TitleIconCard";
import { useSeguroStore } from "../../context";
import { Icon } from "@iconify/react/dist/iconify.js";
import { redirect, usePathname } from "next/navigation";
import { typeOf } from "react-is";
import { tipoDataCertificadoSeguro } from "@/app/(DashboardLayout)/types/certificado-seguro/type-certificado-seguro";
import { tipoDataSeguro } from "../../type/type-seguro";
import { formatToDate, formatToDateTime, formatToTime } from "@/app/api/globalFetcher";
import FormCertificadoMercancia from "../../components/form-certificado-mercancia";
import FormCertificadoMercanciaSafe from "../../components/form-certificado-mercancia-safe";
import FormSubirArachivoCertificado from "../../components/form-subir-archivo";
import FormCertificadoContenedor from "../../components/form-certificado-contenedor";
import FormCertificadoContenedorSafe from "../../components/form-certificado-contenedor-safe";
import DialogoModal from '../../../../components/modal-information/modal-information';
import FormFactura from "../../components/form-factura";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
const columnasCertificadosSeguros = createColumnHelper<tipoDataCertificadoSeguro>();

const statusOptions:{ [key: number]: string } = {
   0: "CANCELADO",
   1: "PENDIENTE",
   2: "EMITIDO",
   3: "FACTURA PENDIENTE",
   4: "FACTURADO",
};

const statusColorMapping: { [key: number]: string } = {
  0: "error",
  1: "warning",
  2: "primary",
  3: "primary",
  4: "success",
};

interface ErrorMessage {
    motivoCSErr: string;
}

const errorMessage: ErrorMessage = {
    motivoCSErr: "",
};

function page() {
    const pathName = usePathname();
    const idString = pathName.split("/").pop();
    const idSeguroDet=Number(idString);    
    const [seguroDetalle,setSeguroDetalle]=useState<tipoDataSeguro | null>(null);
    const {seguros,loading,error,alert,clearAlert,getCertificadoSeguro,certificadoSeguro,deleteCertificadoSeguro,getClienteDetalle,messageNoAddCertificado,getSeguroFactura,descargarFacturaPdf,descargarFacturaXml,sendSolcitudFactura}=useSeguroStore();
    const [tipoPregunta,setTipoPregunta]=useState(0);
    const [isDeleteModalOpen,setIsDeleteModalOpen]=useState(false);
    const [isMotivoDeleteModalOpen,setIsMotivoDeleteModalOpen]=useState(false);
    const [motivoVar,setMotivoVar]=useState('');
    const [certificadoSeguroToDelete,setCertificadoSeguroToDelete]=useState<number | null>(null);
    const [isModalOpenCertificadoMercancia,setIsModalOpenCertificadoMercancia]=useState(false);
    const [isModalOpenCertificadoContenedor,setIsModalOpenCertificadoContenedor]=useState(false);
    const [errorMessages, setErrorMessages] = useState(errorMessage);
    const [isModalOpenSubirArchivo,setIsModalOpenSubirArchivo]=useState(false);
    const [idCertificadoSeguro,setIdCertificadoSeguro]=useState(0);
    const [isFacturarModalOpen,setIsFacturarModalOpen]=useState(false);
    const [idSeguroCertificado,setIdSeguroCertificado]=useState(0);
    const [motivoCS,setMotivoCS]=useState(''); 
    const [columnFilters, setColumnFilters] = React.useState([]);
    const [filters, setFilters] = useState<{ [key: string]: string }>({
            /* nomBeneficiario: '',
            certificadoUnoCS:'',
            numGuiaSeg:'',
            nomUsuario:'',
            fechaAltaSeg:'', */
        }); 

    /* ABRIMOS LA VENTANA MODAL DE UPDATE */
    const returnCliente = () => {
        redirect(`/seguros`);
    };

    /* DEFINIMOS LAS COLUMNAS CON DATOS Y CABECERAS */
    const columns = [
      columnasCertificadosSeguros.accessor("idEstatusCS", {
        cell: (info) => (
          <Badge
            color={`light${statusColorMapping[info.getValue() || 0]}`}
            className="capitalize"
          >
            {`${statusOptions[info.getValue() || 0]}`} 
          </Badge>
        ),
        header: () => <div className="w-[80px] text-[12px]">Estatus</div>,
      }),
      columnasCertificadosSeguros.accessor("certificadoUnoCS", {
        cell: (info) => (
          <>
          {
            info.row.original.idTipoSolicitudSeg==18018
              ? <div className="truncate line-clamp-2 text-center w-[200px]">
                    <h6 className="text-[12px]">{info.row.original.certificadoUnoCS}</h6>
                    <p className="text-[12px]">{info.row.original.nomUsuario}</p>
                </div>
              : <div className="truncate line-clamp-3 text-center w-[200px]">
                    <h6 className="text-[12px]">{info.row.original.certificadoUnoCS}</h6>
                    <p className="text-[12px]">{info.row.original.nomUsuario}</p>
                    <p className="text-[12px]">Vendido a: {info.row.original.cuotaAsignadaClienteSeg}</p>
                </div>
          }
          </>                
        ),
        header: () => <div className="truncate line-clamp-3 w-[200px] text-[12px]">Certificado</div>,
      }),
      columnasCertificadosSeguros.accessor("facturaCS", {
        cell: (info) => (
          <div className="text-center w-[150px]">
            <p className="text-[12px]">{
              info.row.original.facturaCS
                ? info.row.original.facturaCS
                : 'Pendiente de generar'
            }</p>
          </div>
        ),
        header: () => <div className="truncate line-clamp-2 w-[150px] text-[12px]">Factura</div>,
      }),
      columnasCertificadosSeguros.accessor("fechaSubioCertificadoCS", {
        cell: (info) => (
          info.getValue()
            ? (
              <div className="truncate line-clamp-2 text-center w-[100px]">
                <h6 className="text-[12px]">
                  {formatToDate(info.getValue())}
                </h6>
                <p className="text-[12px]">
                  {formatToTime(info.getValue())}
                </p>
              </div>
            )
            : ''
          
        ),
        header: () => <div className="w-[100px] text-[12px]">Fecha certificado</div>,
      }),
      columnasCertificadosSeguros.accessor("fechaAltaCS", {
        cell: (info) => (
          <div className="truncate line-clamp-2 text-center w-[100px]">
            <h6 className="text-[12px]">
              {formatToDate(info.getValue())}
            </h6>
            <p className="text-[12px]">
              {formatToTime(info.getValue())}
            </p>
          </div>
        ),
        header: () => <div className="w-[100px] text-[12px]">Fecha creación</div>,
      }),
      columnasCertificadosSeguros.accessor("idCertificadoSeguro", {
        cell: (info:any) => (
          <>
          {
            info.row.original.idEstatusCS==0
              ? <button
                  onClick={() =>openMotivoDeleteModal(info.row.original.motivoCS)}
                  className="hover:text-error"
                  title="Motivo"
                >
                  <Icon icon='ic:outline-error' className="text-base me-1" width={22} />
                </button>
              : <>
                  <button //BOTON DESCARGAR XML
                    onClick={() => descargarFacturaXml(info.row.original.idFacturaCS)}
                    className="hover:text-orange-500 mr-2"
                    title="Descargar XML"
                    disabled={info.row.original.facturaCS ? false : true}
                  >
                    <Icon icon='mdi:file-code' className="text-base me-1" width={22} />
                  </button>

                  <button
                    onClick={()=>{
                      descargarFacturaPdf(info.row.original.idFacturaCS);
                    }}
                    className="hover:text-amber-500 mr-2"
                    title="Descargar factura"
                    disabled={info.row.original.facturaCS ? false : true}
                  >
                    <Icon icon='mdi:file-pdf' className="text-base me-1" width={22} />
                  </button>

                  <button //FACTURAR
                    onClick={()=>{
                      openModalFacturar(info.row.original.idSeguroCS);
                    }} 
                    className="hover:text-success mr-2"
                    title="Generar factura"
                    disabled={
                      info.row.original.facturaCS 
                        ? true 
                        : info.row.original.idEstatusCS===3
                          ? true
                          : false
                    }
                  >
                    <Icon icon='ic:baseline-folder-zip' className="text-base me-1" width={22} />
                  </button>  

                  <button //ELIMINAR CERTIFICADO
                    onClick={() =>openDeleteModal(info.getValue(),1)}
                    className="hover:text-error"
                    title="Eliminar"
                    disabled={
                      info.row.original.facturaCS 
                        ? true 
                        : info.row.original.idEstatusCS===3
                          ? true
                          : false
                    }
                  >
                    <Icon icon='ic:baseline-delete-forever' className="text-base me-1" width={22} />
                  </button>
                
                  {/* { NO SE USA
                    info.row.original.idTipoSolicitudSeg<3
                    ? <>
                      {
                        info.row.original.certificadoUnoCS
                          ? <button
                              onClick={()=>{handleDownloadFile(1,info.row.original.idCertificadoSeguro)}} 
                              className="hover:text-primary mr-2"
                              title="Descargar certificado"
                            >
                              <Icon icon='ic:round-file-download' className="text-base me-1" width={22} />
                            </button>
                          : <button
                              disabled
                              className="mr-2"
                              title="Descargar certificado"
                            >
                              <Icon icon='ic:round-file-download' className="text-base me-1" width={22} />
                            </button>
                      }

                      {
                        info.row.original.certificadoDosCS
                          ? <button
                              onClick={()=>{handleDownloadFile(2,info.row.original.idCertificadoSeguro)}} 
                              className="hover:text-primary mr-2"
                              title="Descargar certificado"
                            >
                              <Icon icon='ic:round-file-download' className="text-base me-1" width={22} />
                            </button>
                          : <button
                              disabled
                              className="mr-2"
                              title="Descargar certificado"
                            >
                              <Icon icon='ic:round-file-download' className="text-base me-1" width={22} />
                            </button>
                      }

                      {
                        info.row.original.certificadoTresCS
                          ? <button
                              onClick={()=>{handleDownloadFile(3,info.row.original.idCertificadoSeguro)}} 
                              className="hover:text-primary mr-2"
                              title="Descargar certificado"
                            >
                              <Icon icon='ic:round-file-download' className="text-base me-1" width={22} />
                            </button>
                          : <button
                              disabled
                              className="mr-2"
                              title="Descargar certificado"
                            >
                              <Icon icon='ic:round-file-download' className="text-base me-1" width={22} />
                            </button>
                      }
                    </>
                    : null
                  }
                  
                  {
                    info.row.original.idTipoSolicitudSeg<3
                    ? <button
                      onClick={()=>{
                        openAddModalSubirArchivo(info.getValue());
                      }}
                      className="hover:text-success mr-2"
                      title="Subir certificado"
                    >
                      <Icon icon='ic:baseline-upload' className="text-base me-1" width={22} />
                    </button>
                    : null
                  } */}

                </>
          }
            
          </>
        ),
        header: () => <div className="truncate line-clamp-2 w-[200px] text-[12px]">Acciones</div>,
      }),
    ]; 
    
    //FILTROS PARA BUSCAR DATOS EN TABLA
    const filteredData = useMemo(() => {
        return certificadoSeguro.filter(item => {
            return Object.keys(filters).every(key => {
                const filterValue = filters[key].toLowerCase();
                return (item[key as keyof tipoDataCertificadoSeguro]?.toLowerCase().includes(filterValue)) || false;
            });
        });
    }, [certificadoSeguro, filters]); 
  
    /* DEFINIMOS DATOS DE LA TABLA */
    const table = useReactTable({
      data:filteredData,
      columns,
      filterFns: {},
      state: {
        columnFilters,
      },
      onColumnFiltersChange: (filters: any) => setColumnFilters(filters),
      getCoreRowModel: getCoreRowModel(),
      getFilteredRowModel: getFilteredRowModel(),
      getSortedRowModel: getSortedRowModel(),
      getPaginationRowModel: getPaginationRowModel(),
      /* debugTable: true,
      debugHeaders: true,
      debugColumns: false, */
    });

      
  /* ABRIMOS LA VENTANA MODAL DE CERTIFICADO PARA MERCANCIA*/
  const openAddModalCertificadoMercancia = () => {
    const seguroEdit:any=certificadoSeguro.find((seguro)=>(seguro.idEstatusCS!==0));
    seguroEdit ? messageNoAddCertificado() : setIsModalOpenCertificadoMercancia(true)
  };

  /* CERRAMOS LA VENTANA MODAL DE CERTIFICADO PARA MERCANCIA */
  const closeModalCertificadoMercancia=()=>{
    setIsModalOpenCertificadoMercancia(false);
  }

  /* ABRIMOS LA VENTANA MODAL DE CERTIFICADO PARA CONTENEDOR*/
  const openAddModalCertificadoContenedor = () => {
    const seguroEdit:any=certificadoSeguro.find((seguro)=>(seguro.idEstatusCS!==0));
    seguroEdit ? messageNoAddCertificado() : setIsModalOpenCertificadoContenedor(true)
  };

  /* CERRAMOS LA VENTANA MODAL DE CERTIFICADO PARA CONTENEDOR */
  const closeModalCertificadoContenedor=()=>{
    setIsModalOpenCertificadoContenedor(false);
  }

  /* ABRIMOS LA VENTANA MODAL DE SUBIR ARCHIVO DE CERTIFICADO*/
  const openAddModalSubirArchivo = (idCertificadoSeguro:any) => {
    setIdCertificadoSeguro(Number(idCertificadoSeguro))
    setIsModalOpenSubirArchivo(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE SUBIR ARCHIVO DE CERTIFICADO */
  const closeModalSubirArchivo=()=>{
    setIsModalOpenSubirArchivo(false);
  }

  /* ABRIMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const openDeleteModal = (id: number,tipoPregunta:number) => {
    setCertificadoSeguroToDelete(id);
    setTipoPregunta(tipoPregunta)
    setIsDeleteModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setCertificadoSeguroToDelete(null);
    setTipoPregunta(0)
  };

  /* ABRIMOS LA VENTANA MODAL PARA VER EL MOTIVO DE ELIMINACION */
  const openMotivoDeleteModal = (motivo: string) => {
    setMotivoVar(motivo);
    setIsMotivoDeleteModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL PARA VER EL MOTIVO DE ELIMINACION */
  const closeMotivoDeleteModal = () => {
    setIsMotivoDeleteModalOpen(false);
  };

  /* ABRIMOS LA VENTANA MODAL DE FACTURAR */
  const openModalFacturar = async (idSeguro: number) => {
    setIdSeguroCertificado(idSeguro)
    await getSeguroFactura(idSeguro)
    setIsFacturarModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE FACTURAR */
  const closeModalFacturar = () => {
    setIsFacturarModalOpen(false);
  };

  /* CONFIRMAMOS EL ELIMINAR REGISTRO */
  const confirmDelete = async () => {
    if (certificadoSeguroToDelete !== null) {

      if(!motivoCS && tipoPregunta==1){
        errorMessage.motivoCSErr = "Campo obligatorio";
        setErrorMessages(errorMessage);
      }else{
        errorMessage.motivoCSErr = "";
        setErrorMessages(errorMessage);

        const formCertificadoSeguro={motivoCS}
        await deleteCertificadoSeguro(certificadoSeguroToDelete,formCertificadoSeguro);

        setMotivoCS('')
        closeDeleteModal();
      }
      
    }
  };

  /* CONFIRMAMOS ENVIAR SOLICITUD DE FACTURACION */
  /* const confirmSendSolicitud = async () => {
    if (certificadoSeguroToDelete !== null && tipoPregunta==2) {

      await sendSolcitudFactura(certificadoSeguroToDelete)
      closeDeleteModal()
      
    }
  }; */

  //DESCARGAR ARCHIVOS
  const handleDownloadFile = (numArchivo:number,idCertificadoSeguro:any) => {
    // URL del archivo a descargar (puede ser una URL externa o un archivo local)
    let fileUrl = ''; // Reemplaza con tu URL
    const fileName = 'archivoUnoCS-1768458925207-304413928.pdf'; // Nombre que tendrá el archivo descargado

    const certificadoFound:any=certificadoSeguro.find((seguro)=>(seguro.idCertificadoSeguro===idCertificadoSeguro));

    if(numArchivo===1){
      fileUrl='localhost:4000'+certificadoFound.urlArchivoUnoCS
    } else if(numArchivo===2){
      fileUrl=certificadoFound.urlArchivoDosCS
    } else if(numArchivo===3){
      fileUrl=certificadoFound.urlArchivoTresCS
    } 

    // Crear un enlace temporal
    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = fileName; // Establece el nombre del archivo
    document.body.appendChild(link);
    link.click(); // Simula el clic en el enlace
    document.body.removeChild(link); // Limpia el DOM
  };

 /*  useEffect(()=>{
      CARGAMOS LA LISTA DE REGISTROS 
      getCertificadoSeguro(idSeguroDet);
  },[certificadoSeguro]); */

  useEffect(()=>{

      const seguroEdit:any=seguros.find((seguro)=>(seguro.idSeguro===idSeguroDet));
      setSeguroDetalle(seguroEdit);
      getClienteDetalle(Number(seguroEdit?.idClienteSeg));

  },[alert]);

  useEffect(()=>{
      /* ACTIVAN LAS ALERTAS DE MENSAJES DE ACCION */
      
      getCertificadoSeguro(idSeguroDet);

      if(alert){
      const timer=setTimeout(() => {
      clearAlert();
      }, 3000);
      return ()=> clearTimeout(timer);
      }
  },[alert,clearAlert]);

  return (
    <>
      {/* CUERPO DE PAGINA */}
      <div className="border rounded-md border-ld overflow-hidden bg-white">

        <div className="flex justify-between items-center border-b border-ld px-6 py-4">
          <h5 className="text-xl font-semibold">Certificado</h5>
        </div>

        <div className="grid grid-cols-12 gap-6 pl-3 pt-3">

          <div className="sm:col-span-1 col-span-12">
            <Button className="h-14 w-14" color={"primary"} onClick={returnCliente} title="Regresar">
              <Icon icon='ic:outline-arrow-back-ios' className="text-base me-1" width={30} />
            </Button>
          </div>

          <div className="md:col-span-7 col-span-12">
            <div>
              <label className="text-base">Beneficiario:</label>
              <label className="text-sm text-black pl-3">{seguroDetalle?.nomBeneficiario}</label>
            </div>
            <div>
              <label className="text-base">Asegurado:</label>
              <label className="text-sm text-black pl-3">{seguroDetalle?.nomAsegurado}</label>
            </div>
          </div>

          <div className="md:col-span-4 col-span-12">
            <div>
              <label className="text-base">Tipo de solicitud:</label>
              <label className="text-sm text-black pl-3">{
                seguroDetalle?.idTipoSolicitudSeg===1
                  ? 'DE CARGA APAR'
                  : seguroDetalle?.idTipoSolicitudSeg===2
                    ? 'DE CONTENEDOR APAR'
                    : seguroDetalle?.idTipoSolicitudSeg===18018
                      ? 'DE CONTENEDOR SAFELINK'
                      : 'DE CARGA SAFELINK'
              }</label>
            </div>
            <div>
              <label className="text-base">Estatus:</label>
              <label className="text-sm text-black pl-3">{
                seguroDetalle?.idEstatusSeg===0
                  ? 'NUEVA'
                  : seguroDetalle?.idEstatusSeg===1
                    ? 'NUEVA'
                    : seguroDetalle?.idEstatusSeg===2
                      ? 'CERTIFICADO EMITIDO'
                      : seguroDetalle?.idEstatusSeg===3
                        ? 'CALCULADO'
                        : 'FACTURADO'
              }</label>
            </div>
          </div>

        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      className="text-base text-ld font-semibold py-3 text-center border-b border-ld px-2 py-3"
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-border dark:divide-darkborder">
              {table.getRowModel().rows.map((row) => (
                <tr key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="whitespace-nowrap px-2">
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="sm:flex  gap-2 p-3 items-center justify-between">
          <div className="flex items-center gap-2">
            {/* <Button color="primary" onClick={() => rerender()}>
              Force Rerender
            </Button> */}
            <h1 className="text-gray-700">
              {table.getPrePaginationRowModel().rows.length} Filas
            </h1>
          </div>
          <div className="sm:flex  items-center gap-2 sm:mt-0 mt-3">
            
            <div className="sm:flex items-center gap-2">
              <div className="flex ">
                <h2 className="text-gray-700 pe-1">Pagina</h2>
                <h2 className="font-semibold text-gray-900">
                  {table.getState().pagination.pageIndex + 1} de{" "}
                  {table.getPageCount()}
                </h2>
              </div>
              <div className="flex items-center gap-2 ">
                | ir a la pagina:
                <input
                  type="number"
                  min="1"
                  max={table.getPageCount()}
                  defaultValue={table.getState().pagination.pageIndex + 1}
                  onChange={(e) => {
                    const page = e.target.value
                      ? Number(e.target.value) - 1
                      : 0;
                    table.setPageIndex(page);
                  }}
                  className="w-16  form-control-input"
                />
              </div>
              <div className="select-md sm:mt-0 mt-3">
                <select
                  value={table.getState().pagination.pageSize}
                  onChange={(e) => {
                    table.setPageSize(Number(e.target.value));
                  }}
                  className="border  w-20"
                >
                  {[10, 15, 20, 25].map((pageSize) => (
                    <option key={pageSize} value={pageSize}>
                      {pageSize}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2 sm:mt-0 mt-3">
                <Button
                  size="small"
                  onClick={() => table.setPageIndex(0)}
                  disabled={!table.getCanPreviousPage()}
                  className="bg-lightgray dark:bg-dark hover:bg-lightprimary dark:hover:bg-lightprimary disabled:opacity-50"
                >
                  <IconChevronsLeft className="text-ld" size={20} />
                </Button>
                <Button
                  size="small"
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                  className="bg-lightgray dark:bg-dark hover:bg-lightprimary dark:hover:bg-lightprimary disabled:opacity-50"
                >
                  <IconChevronLeft className="text-ld" size={20} />
                </Button>
                <Button
                  size="small"
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                  className="bg-lightgray dark:bg-dark hover:bg-lightprimary dark:hover:bg-lightprimary disabled:opacity-50"
                >
                  <IconChevronRight className="text-ld" size={20} />
                </Button>
                <Button
                  size="small"
                  onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                  disabled={!table.getCanNextPage()}
                  className="bg-lightgray dark:bg-dark hover:bg-lightprimary dark:hover:bg-lightprimary disabled:opacity-50"
                >
                  <IconChevronsRight className="text-ld" size={20} />
                </Button>
              </div>
            </div>
          </div>
        </div>

      </div>  

      {
      seguroDetalle?.idTipoSolicitudSeg===1
        ? ( //MERCANCIA
          <Button className="h-14 w-14 flex justify-center items-center fixed bottom-6 end-6  rounded-full hover:bg-primaryemphasis" color={"success"} onClick={openAddModalCertificadoMercancia} >
            <IconPlus />
          </Button>  
        )
        : seguroDetalle?.idTipoSolicitudSeg===2
          ? ( //CONTENEDOR
            <Button className="h-14 w-14 flex justify-center items-center fixed bottom-6 end-6  rounded-full hover:bg-primaryemphasis" color={"success"} onClick={openAddModalCertificadoContenedor} >
              <IconPlus />
            </Button> 
          )
          : seguroDetalle?.idTipoSolicitudSeg===18018
            ?( //CONTENEDOR
              <Button className="h-14 w-14 flex justify-center items-center fixed bottom-6 end-6  rounded-full hover:bg-primaryemphasis" color={"success"} onClick={openAddModalCertificadoContenedor} >
                <IconPlus />
              </Button> 
            )
            :( //MERCANCIA
              <Button className="h-14 w-14 flex justify-center items-center fixed bottom-6 end-6  rounded-full hover:bg-primaryemphasis" color={"success"} onClick={openAddModalCertificadoMercancia} >
                <IconPlus />
              </Button>  
            )
      }

      

      {/* MODAL PARA AGREGAR EL CERTIFICADO EN MERCANCIA */}
      <Modal show={isModalOpenCertificadoMercancia} size="6xl" onClose={closeModalCertificadoMercancia} >
        <Modal.Header className="pb-0">Agregar un certificado al seguro</Modal.Header>
        <Modal.Body>
          {
            seguroDetalle?.idTipoSolicitudSeg==1
              ? <FormCertificadoMercancia seguroDetalles={seguroDetalle} onClose={closeModalCertificadoMercancia} />
              : <FormCertificadoMercanciaSafe seguroDetalles={seguroDetalle} onClose={closeModalCertificadoMercancia} />
          }
        </Modal.Body>
      </Modal>

      {/* MODAL PARA AGREGAR EL CERTIFICADO EN CONTENEDOR */}
      <Modal show={isModalOpenCertificadoContenedor} size="6xl" onClose={closeModalCertificadoContenedor} >
        <Modal.Header className="pb-0">Agregar un certificado al seguro</Modal.Header>
        <Modal.Body>
          {
            seguroDetalle?.idTipoSolicitudSeg==2
              ? <FormCertificadoContenedor updateData={setSeguroDetalle} seguroDetalles={seguroDetalle} onClose={closeModalCertificadoContenedor} /> 
              : <FormCertificadoContenedorSafe seguroDetalles={seguroDetalle} onClose={closeModalCertificadoContenedor} /> 
          }
        </Modal.Body>
      </Modal>

      {/* MODAL PARA AGREGAR EL ARCHIVO DE LA SOLICITUD*/}
      <Modal show={isModalOpenSubirArchivo} size={'7xl'} onClose={closeModalSubirArchivo} >
        <Modal.Header className="pb-0">
          <div className="grid grid-cols-12 gap-6">
            <div className="md:col-span-4 col-span-12">
              Subir un archivo de certificado
            </div>
            <div className="md:col-span-1 col-span-12">
            </div>
          </div>
        </Modal.Header>
        <Modal.Body>
          <FormSubirArachivoCertificado idCertificadoSeguro={idCertificadoSeguro} onClose={closeModalSubirArchivo} />
        </Modal.Body>
      </Modal>

      {/* MODAL PARA GENERAR FACTURA*/}
      <Modal show={isFacturarModalOpen} size={'4xl'} onClose={closeModalFacturar} >
        <Modal.Header className="pb-0">
          <div className="grid grid-cols-12 gap-6">
            <div className="md:col-span-4 col-span-12">
              Generar factura
            </div>
            <div className="md:col-span-1 col-span-12">
            </div>
          </div>
        </Modal.Header>
        <Modal.Body>
          <FormFactura idSeguroCertificado={idSeguroCertificado} onCloseFactura={closeModalFacturar} />
        </Modal.Body>
      </Modal>

      {/* MODAL PARA CONFIRMACION DE ELIMINAR REGISTRO */}
      <Modal
      show={isDeleteModalOpen}
      size="md"
      onClose={closeDeleteModal}
      popup
      className="rounded-t-md"
      >
      <Modal.Header />
        <Modal.Body>
            <div className="text-center">
            <IconInfoCircle className="mx-auto mb-4 h-14 w-14 text-gray-400 dark:text-gray-200" />
            <h3 className="mb-5 text-lg font-normal text-gray-500 dark:text-gray-400">
              {
                tipoPregunta==1
                  ? '¿Estás seguro que deseas eliminar el registro?'
                  : '¿Estás seguro que deseas enviar la solicitud para facturar?'
              }
                
            </h3>
            <form >
              {
                tipoPregunta==1
                  ? <div className="md:col-span-6 col-span-12">
                      <label htmlFor="" className="mb-2 block capitalize text-black">
                          <span className="text-red-500">*</span>Motivo de cancelación:
                      </label>
                      <Textarea
                          placeholder="Motivo de cancelación"
                          className="resize-none w-full h-[150px]"
                          onChange={(e)=>setMotivoCS(e.target.value.toUpperCase())}
                          value={motivoCS}
                          maxLength={250}
                      />
                      <span className="text-red-500">{errorMessage.motivoCSErr}</span>
                    </div>
                  : null
              }
              
            
            <div className="flex justify-center gap-4 pt-3">
              {
                tipoPregunta==1
                  ? <Button color="failure" onClick={confirmDelete}>
                      Si, eliminar
                    </Button>
                  : <Button color="success" /* onClick={confirmSendSolicitud} */>
                      Si, enviar
                    </Button>
              }
                
                <Button color="gray" onClick={closeDeleteModal}>
                No, cancelar
                </Button>
            </div> 
            </form>
            </div>
        </Modal.Body>   
      </Modal>

      <DialogoModal isOpenDialogo={isMotivoDeleteModalOpen} closeDialogo={closeMotivoDeleteModal} title={'Motivo de eliminacion de certificado'} content={motivoVar} />

      {/* ALERTAS DE ACCION */}
      {alert && (
        <Alert
          color={alert.type}
          rounded
          className="fixed mx-auto start-0 end-0 top-3 w-fit z-50"
          icon={() => (
            <Icon
              icon={alert.icon}
              className="text-green"
              height={25}
            />
          )}
        >
          <span className="ms-2 font-medium">{alert.message}</span>
        </Alert>
      )}
      {/* MODAL LOADING */}
      <LoadingModal loading={loading} />
    </>
  );
}

export default page;