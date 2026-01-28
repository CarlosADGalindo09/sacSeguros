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
import FormSubirArachivoCertificado from "../../components/form-subir-archivo";
//import FormCertificadoContenedor from "../../components/form-certificado-contenedor";
const columnasCertificadosSeguros = createColumnHelper<tipoDataCertificadoSeguro>();

const statusOptions:{ [key: number]: string } = {
   0: "PENDIENTE",
   1: "EMITIDO",
   2: "CANCELADO",
};

const statusColorMapping: { [key: number]: string } = {
  0: "warning",
  1: "success",
  2: "error",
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
    const {seguros,loading,error,alert,clearAlert,getCertificadoSeguro,certificadoSeguro,deleteCertificadoSeguro,getClienteCertificado}=useSeguroStore();
    const [isDeleteModalOpen,setIsDeleteModalOpen]=useState(false);
    const [certificadoSeguroToDelete,setCertificadoSeguroToDelete]=useState<number | null>(null);
    const [isModalOpenCertificadoMercancia,setIsModalOpenCertificadoMercancia]=useState(false);
    const [isModalOpenCertificadoContenedor,setIsModalOpenCertificadoContenedor]=useState(false);
    const [errorMessages, setErrorMessages] = useState(errorMessage);
    const [isModalOpenSubirArchivo,setIsModalOpenSubirArchivo]=useState(false);
    const [idCertificadoSeguro,setIdCertificadoSeguro]=useState(0);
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
                <div className="truncate line-clamp-3 text-center w-[200px]">
                    <p className="text-[12px]">{info.row.original.certificadoUnoCS}</p>
                    <p className="text-[12px]">{info.row.original.nomUsuario}</p>
                    <p className="text-[12px]">Vendido a: {info.row.original.cuotaAplicadaCS}</p>
                </div>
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
            {info.row.original.facturaCS
                    ? <button
                          /* onClick={() => openVistaPrevioSeguro(info.getValue())} */
                          className="hover:text-orange-500 mr-2"
                          title="XML"
                        >
                          <Icon icon='mdi:file-code' className="text-base me-1" width={20} />
                        </button>
                    : <button
                        disabled
                        className="mr-2"
                        title="XML"
                      >
                        <Icon icon='mdi:file-code' className="text-base me-1" width={20} />
                      </button>}

                  {info.row.original.facturaCS
                    ? <button
                        /* onClick={()=>{
                          openModalDetalles(info.getValue());
                        }} */
                        className="hover:text-amber-500 mr-2"
                        title="Factura"
                      >
                        <Icon icon='mdi:file-pdf' className="text-base me-1" width={20} />
                      </button>
                    : <button
                        disabled
                        className="mr-2"
                        title="Factura"
                      >
                        <Icon icon='mdi:file-pdf' className="text-base me-1" width={20} />
                      </button>}
              
                  {info.row.original.certificadoUnoCS
                    ? <button
                        onClick={()=>{handleDownloadFile(1,info.row.original.idCertificadoSeguro)}} 
                        className="hover:text-primary mr-2"
                        title="Descargar certificado"
                      >
                        <Icon icon='ic:round-file-download' className="text-base me-1" width={20} />
                      </button>
                    : <button
                        disabled
                        className="mr-2"
                        title="Descargar certificado"
                      >
                        <Icon icon='ic:round-file-download' className="text-base me-1" width={20} />
                      </button>}

                  {info.row.original.certificadoDosCS
                    ? <button
                        onClick={()=>{handleDownloadFile(2,info.row.original.idCertificadoSeguro)}} 
                        className="hover:text-primary mr-2"
                        title="Descargar certificado"
                      >
                        <Icon icon='ic:round-file-download' className="text-base me-1" width={20} />
                      </button>
                    : <button
                        disabled
                        className="mr-2"
                        title="Descargar certificado"
                      >
                        <Icon icon='ic:round-file-download' className="text-base me-1" width={20} />
                      </button>}

                  {info.row.original.certificadoTresCS
                    ? <button
                        onClick={()=>{handleDownloadFile(3,info.row.original.idCertificadoSeguro)}} 
                        className="hover:text-primary mr-2"
                        title="Descargar certificado"
                      >
                        <Icon icon='ic:round-file-download' className="text-base me-1" width={20} />
                      </button>
                    : <button
                        disabled
                        className="mr-2"
                        title="Descargar certificado"
                      >
                        <Icon icon='ic:round-file-download' className="text-base me-1" width={20} />
                      </button>}
                
                  <button
                    onClick={()=>{
                      openAddModalSubirArchivo(info.getValue());
                    }}
                    className="hover:text-success mr-2"
                    title="Subir certificado"
                  >
                    <Icon icon='ic:baseline-upload' className="text-base me-1" width={20} />
                  </button>
                
                  <button
                    /* onClick={()=>{
                      openEditModal(info.getValue());
                    }} */
                    className="hover:text-success mr-2"
                    title="Generar factura"
                  >
                    <Icon icon='ic:baseline-folder-zip' className="text-base me-1" width={20} />
                  </button>

                  <button
                    onClick={() =>openDeleteModal(info.getValue())}
                    className="hover:text-error"
                    title="Eliminar"
                  >
                    <Icon icon='ic:baseline-delete-forever' className="text-base me-1" width={20} />
                  </button>
            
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
    setIsModalOpenCertificadoMercancia(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE CERTIFICADO PARA MERCANCIA */
  const closeModalCertificadoMercancia=()=>{
    setIsModalOpenCertificadoMercancia(false);
  }

  /* ABRIMOS LA VENTANA MODAL DE CERTIFICADO PARA CONTENEDOR*/
  const openAddModalCertificadoContenedor = () => {
    setIsModalOpenCertificadoContenedor(true);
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
  const openDeleteModal = (id: number) => {
    setCertificadoSeguroToDelete(id);
    setIsDeleteModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setCertificadoSeguroToDelete(null);
  };

  /* CONFIRMAMOS EL ELIMINAR REGISTRO */
  const confirmDelete = async () => {
    if (certificadoSeguroToDelete !== null) {

      if(!motivoCS){
        errorMessage.motivoCSErr = "Campo obligatorio";
        setErrorMessages(errorMessage);
      }else{
        errorMessage.motivoCSErr = "";
        setErrorMessages(errorMessage);

        const formCertificadoSeguro={motivoCS}
        await deleteCertificadoSeguro(certificadoSeguroToDelete,formCertificadoSeguro);
        closeDeleteModal();
      }
      
    }
  };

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

  useEffect(()=>{
      /* CARGAMOS LA LISTA DE REGISTROS */
      /* getClienteDetalles(idNum); */
      getCertificadoSeguro(idSeguroDet);

      const seguroEdit:any=seguros.find((seguro)=>(seguro.idSeguro===idSeguroDet));
      setSeguroDetalle(seguroEdit);
      getClienteCertificado(Number(seguroEdit?.idClienteSeg));

      /* ACTIVAN LAS ALERTAS DE MENSAJES DE ACCION */
      if(alert){
      const timer=setTimeout(() => {
      clearAlert();
      }, 3000);
      return ()=> clearTimeout(timer);
      }
  },[alert,clearAlert,getCertificadoSeguro,getClienteCertificado]);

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
                seguroDetalle?.idTipoSeguroSeg===1
                  ? 'DE CARGA'
                  : 'DE CONTENEDOR'
              }</label>
            </div>
            <div>
              <label className="text-base">Estatus:</label>
              <label className="text-sm text-black pl-3">{
                seguroDetalle?.idEstatusSeg===0
                  ? 'NUEVA'
                  : seguroDetalle?.idEstatusSeg===1
                    ? 'EN PROCESO'
                    : 'CERTIFICADO EMITIDO'
              }</label>
            </div>
          </div>

        </div>

        {/* <div className="p-4">
          <div className="flex sm:flex-row flex-col gap-6">
                <div className="w-full">
                  <input
                      id="nomBeneficiario"
                      type="text"
                      name="nomBeneficiario"
                      placeholder="Beneficiario"
                      value={filters.nomBeneficiario}
                      onChange={(e) => setFilters(prev => ({ ...prev, nomBeneficiario: e.target.value }))}
                      className="form-control-input"

                  />
              </div>
              <div className="w-full">
                  <input
                      id="certificadoUnoCS"
                      type="text"
                      name="certificadoUnoCS"
                      placeholder="Certificado"
                      value={filters.certificadoUnoCS}
                      onChange={(e) => setFilters(prev => ({ ...prev, certificadoUnoCS: e.target.value }))}
                      className="form-control-input"
                  />
              </div>
              <div className="w-full">
                  <input
                      id="numGuiaSeg"
                      type="text"
                      name="numGuiaSeg"
                      placeholder="Documento | Contenedor"
                      value={filters.numGuiaSeg}
                      onChange={(e) => setFilters(prev => ({ ...prev, numGuiaSeg: e.target.value }))}
                      className="form-control-input"
                  />
              </div>
              <div className="w-full">
                  <input
                      id="nomUsuario"
                      type="text"
                      name="nomUsuario"
                      placeholder="Usuario"
                      value={filters.nomUsuario}
                      onChange={(e) => setFilters(prev => ({ ...prev, nomUsuario: e.target.value }))}
                      className="form-control-input"
                  />
              </div>
              <div className="w-full">
                  <input
                      id="fechaAltaSeg"
                      type="date"
                      name="fechaAltaSeg"
                      placeholder="Fecha"
                      value={filters.fechaAltaSeg}
                      onChange={(e) => setFilters(prev => ({ ...prev, fechaAltaSeg: e.target.value }))}
                      className="form-control-input"
                  />
              </div>
          </div>
        </div> */}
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

      {seguroDetalle?.idTipoSeguroSeg===1
        ? ( //MERCANCIA
          <Button className="h-14 w-14 flex justify-center items-center fixed bottom-6 end-6  rounded-full hover:bg-primaryemphasis" color={"success"} onClick={openAddModalCertificadoMercancia} >
            <IconPlus />
          </Button>  
        )
        : ( //CONTENEDOR
          <Button className="h-14 w-14 flex justify-center items-center fixed bottom-6 end-6  rounded-full hover:bg-primaryemphasis" color={"success"} onClick={openAddModalCertificadoContenedor} >
            <IconPlus />
          </Button> 
        )
      }

      

      {/* MODAL PARA AGREGAR EL CERTIFICADO EN MERCANCIA */}
      <Modal show={isModalOpenCertificadoMercancia} size="6xl" onClose={closeModalCertificadoMercancia} >
        <Modal.Header className="pb-0">Agregar un certificado al seguro</Modal.Header>
        <Modal.Body>
          <FormCertificadoMercancia seguroDetalles={seguroDetalle} onClose={closeModalCertificadoMercancia} />
        </Modal.Body>
      </Modal>

      {/* MODAL PARA AGREGAR EL CERTIFICADO EN CONTENEDOR */}
      <Modal show={isModalOpenCertificadoContenedor} size="6xl" onClose={closeModalCertificadoContenedor} >
        <Modal.Header className="pb-0">Agregar un certificado al seguro</Modal.Header>
        <Modal.Body>
          {/* <FormCertificadoContenedor seguroDetalles={seguroDetalle} onClose={closeModalCertificadoContenedor} />  */}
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
                ¿Estás seguro que deseas eliminar el registro?
            </h3>
            <form >
              <div className="md:col-span-6 col-span-12">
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
            
            <div className="flex justify-center gap-4 pt-3">
                <Button color="failure" onClick={confirmDelete}>
                Si, eliminar
                </Button>
                <Button color="gray" onClick={closeDeleteModal}>
                No, cancelar
                </Button>
            </div> 
            </form>
            </div>
        </Modal.Body>   
      </Modal>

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
    </>
  );
}

export default page;