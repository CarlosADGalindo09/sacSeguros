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
import { Alert, Badge, Button, Modal, Textarea } from "flowbite-react";
import {
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconEdit,
  IconInfoCircle,
  IconPackage,
  IconPlus,
  IconSquareX,
  IconTruck,
} from "@tabler/icons-react";
import TitleIconCard from "@/app/components/shared/TitleIconCard";
import { Input, Transition, TransitionChild } from '@headlessui/react'
import { useSeguroStore } from "./context";
import {tipoDataSeguro} from './type/type-seguro'
import FormSeleccion from "./components/form-seleccion";
import FormSeguroMercanciaSafe from "./components/form-seguro-mercancia-safe";
import FormSeguroContenedorSafe from "./components/form-seguro-contenedor-safe";
import VistaPreviaMercancia from "./components/vista-previa-mercancia";
import VistaPreviaContenedor from "./components/vista-previa-contenedor";
import { Icon } from "@iconify/react/dist/iconify.js";
import { Omit } from "lodash";
import { redirect } from "next/navigation";
import { formatearComoPesos, formatToDate,formatToDateTime,formatToTime } from "@/app/api/globalFetcher";
import { HiInformationCircle } from "react-icons/hi";
import { useSessionStore } from "@/app/auth/context";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import EmailTagsInput from "./components/correos";
const columnasSeguros = createColumnHelper<tipoDataSeguro>();

const colorMap: Record<string, string> = {
  0:'bg-red-700 text-red-700',
  1:'bg-orange-400 text-orange-400',
  2:'bg-blue-500 text-blue-500',
  3:'bg-green-500 text-green-500',
  4:'bg-purple-500 text-purple-500',
};

const facturaMap: Record<string, string> = {
  4:'bg-purple-200',
};

const colorText:{ [key: number]: string } = {
   1: "bg-blue-500",
   2: "bg-orange-500",
   3: "bg-green-500",
};

const tipoSeguro:{ [key: number]: string } = {
   1: "DE CARGA",
   2: "DE CONTENEDOR",
   18018: "DE CONTENEDOR",
   17980: "DE CARGA",
   18013:"DE CARGA" //DEDUCIBLE 0%
};

const statusColorMapping: { [key: number]: string } = {
  1: "success",
  2: "primary",
  3: "warning",
  4: "error",
};

function page() {
  const {seguros,getSeguroEditar,alert,loading,getSeguro,getMisSeguro,deleteSeguro,clearAlert,handleDownloadFilePdfSafeLink,sendMailPdfSafeLink,fijarSeguro,downloadFileExcelClient,sendMailExcelCliente,loginSafeLinkPersonalSac,loginSafeLinkPersonalCliente,sendSolicitudSafeLink,updateCertificarSeguro,sendSolcitudFactura}=useSeguroStore();
  const [editingSeguro,setEditingSeguro]=useState<Omit<tipoDataSeguro,'acciones'> | null>(null);
  const [isDeleteModalOpen,setIsDeleteModalOpen]=useState(false);
  const [tipoPregunta,setTipoPregunta]=useState(1);
  const [idTipoSolicitud,setIdTipoSolicitud]=useState(0);
  const [seguroToDelete,setSeguroToDelete]=useState<number | null>(null);
  //const [isModalOpenSeleccion,setIsModalOpenSeleccion]=useState(false);
  const [isModalOpenMercancia,setIsModalOpenMercancia]=useState(false);
  const [isModalOpenContenedor,setIsModalOpenContenedor]=useState(false);
  const [openVistaRepContenedor, setOpenVistaRepContenedor] = useState(false)
  const [openVistaRepMercancia, setOpenVistaRepMercancia] = useState(false)
  const [seguroDetalle,setSeguroDetalle]=useState<tipoDataSeguro | null>(null);
  const [columnFilters, setColumnFilters] = React.useState([]);
  const [filters, setFilters] = useState<{ [key: string]: string }>({
          nomBeneficiario: '',
          numOperacionSafeLinkSeg:'',
          numGuiaSeg:'',
          nomUsuario:'',
          fechaAltaSeg:'',
      }); 
  const {user}=useSessionStore();
  const userNew=JSON.parse(user);

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [idClienteFactura,setIdClienteFactura]=useState<number | null>(null);
  const [emails, setEmails] = useState<string[]>([]);

  const toggleSelected = (id: number) => {
    setSelectedIds((prev) =>{

      let nuevosIds: number[];
      const seguroFind:any= seguros?.find(p => p.idSeguro === id)

      if(idClienteFactura===Number(seguroFind.idClienteSeg) || !idClienteFactura){
        nuevosIds = prev.includes(id)
          ? prev.filter((item) => item !== id)
          : [...prev, id];

        if (!nuevosIds.length) {
          setIdClienteFactura(null)
        }else{
          setIdClienteFactura(Number(seguroFind.idClienteSeg))
        }

        return nuevosIds;
      }else{
        return prev
      }

    });

  };

  /* DEFINIMOS LAS COLUMNAS CON DATOS Y CABECERAS */
  const columns = [
    columnasSeguros.accessor("nomBeneficiario", {
      cell: (info) => (
        <div className={`flex gap-2 min-w-[330px]`}>
          <div
            className={`h-12 w-1 ${colorMap[info.row.original.idEstatusSeg || 0] || 'bg-gray-400'} `}
          >
          .
          </div>
          <div className="w-full">
            <h6 className="text-[11px]">{info.row.original.nomBeneficiario}</h6>
            <p className="text-[11px] card-subtitle mb-0 mt-1 flex items-center">
               
              {
                info.row.original.idTipoSolicitudSeg===2
                  ? <Icon icon='ph:shipping-container-fill' className="text-base me-1" width={24} />
                  : info.row.original.idTipoSolicitudSeg===18018
                    ? <Icon icon='ph:shipping-container-fill' className="text-base me-1" width={24} />
                    : <Icon icon='ic:baseline-local-shipping' className="text-base me-1" width={24} />
              }
              {
                tipoSeguro[Number(info.row.original.idTipoSolicitudSeg)]
              }
            </p> 
          </div>
            
        </div>
      ),
      header: () => <div className="min-w-[330px] text-[11px]">Beneficiario</div>,
    }),
    columnasSeguros.accessor("idSeguroSafeLinkSeg", {
      cell: (info) => (
        info.row.original.numOperacionSafeLinkSeg
          ?
          <div className={`text-center min-w-[150px]`}>
              <h6 className="text-[11px]">{info.row.original.numOperacionSafeLinkSeg}</h6>
              <p className="text-[11px]">{info.row.original.numSeguridadSafeLinkSeg}</p>
          </div>
          : 'PENDIENTE DE GENERAR'
          
      ),
      header: () => <div className="min-w-[150px] text-[11px]">Certificado</div>,
    }),
    columnasSeguros.accessor("idTipoSolicitudSeg", {
      cell: (info) => (
        info.getValue()==2 || info.getValue()==18018
          ? (
              <div className={`text-center min-w-[150px]`}>
                  <h6 className="text-[11px]">{info.row.original.numGuiaSeg}</h6>
                  <p className="text-[11px]">{info.row.original.numContenedorUnoSeg}</p>
              </div>
          )
          : (
              <div className={`text-center min-w-[150px]`}>
                  <h6 className="text-[11px]">{info.row.original.numGuiaSeg}</h6>
              </div>
          )

      ),
      header: () => <div className="min-w-[150px] text-[11px]">Documento|Contenedor</div>,
    }),
    columnasSeguros.accessor("nomUsuario", {
      cell: (info) => (
        <div className={`min-w-[250px]`}>
            <h6 className="text-[11px]">{info.row.original.nomClienteBase}</h6>
            <p className="text-[11px]">{info.row.original.nomUsuario}</p>
        </div>
      ),
      header: () => <div className="min-w-[250px] text-[11px]">Cliente base | Usuario</div>,
    }),
    columnasSeguros.accessor("fechaAltaSeg", {
      cell: (info) => (
        <div className={`text-center min-w-[120px]`}>
          <h6 className="text-[11px]">
            {formatToDate(info.getValue())}
          </h6>
          <p className="text-[11px]">
            {formatToTime(info.getValue())}
          </p>
        </div>
      ),
      header: () => <div className="min-w-[120px] text-[11px]">Fecha creación</div>,
    }),
    columnasSeguros.accessor("idSeguro", {
      cell: (info:any) => (
        <>
          <div className={userNew.idPerfilU!=3 ? 'flex flex-wrap items-center justify-center gap-1 w-[380px]' : 'flex flex-wrap items-center justify-center gap-1 w-[200px]'}>
            {/* BOTON FIJAR SOLICITUD */}
            <button
                onClick={() =>{fijarSeguro(info.row.original.idSeguro)}}
                className={info.row.original.fijarSeg==1 ? "text-red-500 mr-2" : "hover:text-red-500 mr-2"} 
                title="Fijar seguro"
            >
                <Icon icon='ic:sharp-push-pin' className="text-base me-1" width={22} />
            </button>

            {
              userNew.idPerfilU!=3
              ?<>{/* PARA PERSONAL SAC */}
                {/* BOTON ENVIAR A CLIENTE BORRADOR EXCEL */}
                {/* <button
                  onClick={() =>{sendMailExcelCliente(info.row.original.idSeguro)}}
                  className="hover:text-success mr-2"
                  title="Enviar borrador a cliente"
                >
                    <Icon icon='ic:baseline-attach-email' className="text-base me-1" width={22} />
                </button> */}
                {/* BOTON AGREGAR SOLICITUD PARA FACTURAR */}
                <button
                  onClick={()=>{
                    toggleSelected(info.row.original.idSeguro);
                  }} 
                  className={`mr-2 ${
                      selectedIds.includes(info.row.original.idSeguro)
                          ? "text-primary"
                          : "hover:text-primary"
                  }`}
                  title="Agregar solicitud para facturar"
                  disabled={
                    info.row.original.idEstatusSeg===3 
                    ? info.row.original.idEstatusCS>2
                      ? true
                      : false
                    : true
                  }
                >
                  <Icon icon='ic:baseline-fact-check' className="text-base me-1" width={22} />
                </button>
                {/* BOTON DESCARGAR BORRADOR EXCEL */}
                <button
                  onClick={()=>{downloadFileExcelClient(info.row.original.idSeguro)}}
                  className="hover:text-primary mr-2"
                  title="Descargar borrador del cliente"
                >
                  <Icon icon='ic:round-file-download' className="text-base me-1" width={22} />
                </button>
                {/* BOTON ENVIAR SOLICITUD A SAFELINK */}
                {
                  info.row.original.idEstatusSeg==0
                    ? <button
                      onClick={() =>{openDeleteModal(info.getValue(),3)}}
                      className="hover:text-success mr-2"
                      title="Enviar solicitud a SafeLink"
                      disabled={info.row.original.idEstatusSeg===0 ? false : true}
                    >
                        <Icon icon='ic:baseline-send' className="text-base me-1" width={22} />
                    </button>
                    :<button
                      onClick={() =>{openDeleteModal(info.getValue(),4)}}
                      className="hover:text-success mr-2"
                      title="Certificar solicitud"
                      disabled={info.row.original.idEstatusSeg===1 ? false : true}
                    >
                        <Icon icon='ic:baseline-send' className="text-base me-1" width={22} />
                    </button>
                }
                
                {/* VISTA PREVIA DEL SEGURO */}
                {info.row.original.idTipoSolicitudSeg!==18018
                  ? (
                    <button
                      onClick={() => openVistaPrevioSeguroMercancia(info.getValue())}
                      className="hover:text-orange-500 mr-2"
                      title="Vista previa"
                    >
                      <Icon icon='ic:baseline-remove-red-eye' className="text-base me-1" width={22} />
                    </button>
                  )
                  : (
                    <button
                      onClick={() => openVistaPrevioSeguroContenedor(info.getValue())}
                      className="hover:text-orange-500 mr-2"
                      title="Vista previa"
                    >
                      <Icon icon='ic:baseline-remove-red-eye' className="text-base me-1" width={22} />
                    </button>
                  )
                }
                {/* BOTON PARA REENVIAR CORREO DESDE SAFELINK */}
                <button
                  onClick={() =>{openDeleteModal(info.getValue(),2)}}
                  className="hover:text-success mr-2"
                  title="Enviar certificado por correo"
                  disabled={info.row.original.idEstatusSeg>1 ? false : true}
                >
                    <Icon icon='ic:baseline-attach-email' className="text-base me-1" width={22} />
                </button> 
                {/* BOTON PARA DESCARGAR CERTIFICADO DESDE SAFELINK */}
                <button
                  onClick={()=>{handleDownloadFilePdfSafeLink(info.row.original.idSeguroSafeLinkSeg,userNew.idUsuario)}} 
                  className="hover:text-primary mr-2"
                  title="Descargar certificado"
                  disabled={info.row.original.idEstatusSeg>1 ? false : true}
                >
                  <Icon icon='ic:round-file-download' className="text-base me-1" width={22} />
                </button>
                {/* BOTON EDITAR */}
                <button
                  onClick={()=>{
                    openEditModal(info.getValue());
                  }}
                  className="hover:text-primary mr-2"
                  title="Editar"
                >
                  <Icon icon='ic:baseline-border-color' className="text-base me-1" width={22} /> 
                </button>
                {/* BOTON PARA ENTRAR A DETALLES Y HACER CALCULO */}
                <button
                  onClick={()=>{
                    openModalDetalles(info.getValue());
                  }}
                  className="hover:text-amber-500 mr-2"
                  title="Certificado"
                  disabled={info.row.original.idEstatusSeg>1 ? false : true}
                >
                  <Icon icon='mdi:decagram' className="text-base me-1" width={22} />
                </button>
                {/* BOTON ELIMINAR */}
                <button
                  onClick={() =>openDeleteModal(info.getValue(),1)}
                  className="hover:text-error"
                  title="Eliminar"
                  disabled={info.row.original.idEstatusSeg===0 ? false : true}
                >
                  <Icon icon='ic:baseline-delete-forever' className="text-base me-1" width={22} />
                </button>
              </>

              :<> {/* PARA PERSONAL DEL CLIENTE */}
                {/* BOTON DESCARGAR BORRADOR EXCEL */}
                <button
                  onClick={()=>{downloadFileExcelClient(info.row.original.idSeguro)}}
                  className="hover:text-primary mr-2"
                  title="Descargar borrador de la solicitud"
                >
                  <Icon icon='ic:round-file-download' className="text-base me-1" width={22} />
                </button>

                {/* VISTA PREVIA DEL SEGURO */}
                {info.row.original.idTipoSolicitudSeg!==18018
                  ? (
                    <button
                      onClick={() => openVistaPrevioSeguroMercancia(info.getValue())}
                      className="hover:text-orange-500 mr-2"
                      title="Vista previa"
                    >
                      <Icon icon='ic:baseline-remove-red-eye' className="text-base me-1" width={22} />
                    </button>
                  )
                  : (
                    <button
                      onClick={() => openVistaPrevioSeguroContenedor(info.getValue())}
                      className="hover:text-orange-500 mr-2"
                      title="Vista previa"
                    >
                      <Icon icon='ic:baseline-remove-red-eye' className="text-base me-1" width={22} />
                    </button>
                  )
                }
                {/* BOTON PARA DESCARGAR CERTIFICADO DESDE SAFELINK */}
                <button
                  onClick={()=>{handleDownloadFilePdfSafeLink(info.row.original.idSeguroSafeLinkSeg,userNew.idUsuario)}} 
                  className="hover:text-primary mr-2"
                  title="Descargar certificado"
                  disabled={info.row.original.idEstatusSeg>1 ? false : true}
                >
                  <Icon icon='ic:round-file-download' className="text-base me-1" width={22} />
                </button>
              </>
            }

          </div>          
        </>
      ),
      header: () => <div className={userNew.idPerfilU!=3 ? 'w-[380px] text-[11px] text-center' : 'w-[200px] text-[11px] text-center'}>Acciones</div>,
    }),
  ]; 

  //FILTROS PARA BUSCAR DATOS EN TABLA
  const filteredData = useMemo(() => {
      return seguros.filter(item => {
          return Object.keys(filters).every(key => {
              const filterValue = filters[key].toLowerCase();

              if (!filterValue) return true;

              if (key === "numOperacionSafeLinkSeg") {
                return (
                  item.numOperacionSafeLinkSeg?.toLowerCase().includes(filterValue) ||
                  item.numSeguridadSafeLinkSeg?.toLowerCase().includes(filterValue)
                );
              }else if(key === "nomBeneficiario"){
                return (
                  item.nomBeneficiario?.toLowerCase().includes(filterValue)
                );
              }else if(key === "numGuiaSeg"){
                return (
                  item.numGuiaSeg?.toLowerCase().includes(filterValue) ||
                  item.numCajaSeg?.toLowerCase().includes(filterValue) ||
                  item.numContenedorUnoSeg?.toLowerCase().includes(filterValue) ||
                  item.numContenedorDosSeg?.toLowerCase().includes(filterValue)
                );
              }else if(key === "nomUsuario"){
                return (
                  item.nomUsuario?.toLowerCase().includes(filterValue)
                );
              }else if(key === "fechaAltaSeg"){
                return (
                  item.fechaAltaSeg?.toLowerCase().includes(filterValue)
                );
              }
          });
      });
  }, [seguros, filters]); 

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

  /* DESCARGAMOS LOS DATOS A EXCEL */
  const handleDownload = () => {
    const headers = ["Nombre usuario"];
    const rows = seguros.map((item) => [
      item.nomUsuario,
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((e) => e.join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "data-seguros.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  /* ABRIMOS LA PANTALLA DE VISTA PREVIO Y OBTENEMOS LOS DATOS DEL SEGURO CONTENEDOR*/
  const openVistaPrevioSeguroContenedor = async (idSeguro:number) => {
    const seguroFind:any= seguros.find(p => p.idSeguro === idSeguro);
    setSeguroDetalle(seguroFind);
    setOpenVistaRepContenedor(true);
  };

  /* ABRIMOS LA PANTALLA DE VISTA PREVIO Y OBTENEMOS LOS DATOS DEL SEGURO MERCANCIA*/
  const openVistaPrevioSeguroMercancia = async (idSeguro:number) => {
    const seguroFind:any= seguros?.find(p => p.idSeguro === idSeguro);
    setSeguroDetalle(seguroFind);
    setOpenVistaRepMercancia(true);
  };

  /* ABRIMOS EL MODAL DE SELECCION DE PROVEEDOR */
  const openModalSeleccion = async (valor:number) => {
    if(valor==18018){
      setIdTipoSolicitud(valor)
      setIsModalOpenContenedor(true)
    }else{      
      setIdTipoSolicitud(valor)
      setIsModalOpenMercancia(true)
    }
  };

  /* CERRAMOS EL MODAL DE SELECCION DE PROVEEDOR */
  /* const closeModalSeleccion=()=>{
    setIsModalOpenSeleccion(false);
  } */

  /* CERRAMOS LA VENTANA MODAL DE UPDATE */
  const openEditModal = (id:number) => {
    const seguroEdit:any=seguros.find((seguro)=>(seguro.idSeguro===id));
    //getSeguroEditar(seguroEdit)
    setEditingSeguro(seguroEdit)

    //MERCANCIA
    if(seguroEdit.idTipoSolicitudSeg==18018){
      setIsModalOpenContenedor(true);
    //CONTENEDOR
    } else{
      setIsModalOpenMercancia(true);
    }
    
  };

  /* ABRIMOS LA VENTANA DE DETALLES */
  const openModalDetalles = (id:any) => {
    redirect(`/seguros/detalles/${id}`);
  };

  /* CERRAMOS LA VENTANA MODAL DE ADD/UPDATE MERCANCIA*/
  const closeModalMercancia=()=>{
    setIsModalOpenMercancia(false);
    setEditingSeguro(null);
  }

  /* CERRAMOS LA VENTANA MODAL DE ADD/UPDATE CONTENEDOR*/
  const closeModalContenedor=()=>{
    setIsModalOpenContenedor(false);
    setEditingSeguro(null);
  }

  /* ABRIMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const openDeleteModal = (id: number,tipoProceso:number) => {
    setTipoPregunta(tipoProceso)
    if(tipoProceso<5){
      setSeguroToDelete(id);
      setEmails([])
    }    
    setIsDeleteModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setSeguroToDelete(null);
  };

  /* CONFIRMAMOS EL ELIMINAR REGISTRO */
  const confirmDelete = async () => {
    if (seguroToDelete !== null) {
      await deleteSeguro(seguroToDelete);
      closeDeleteModal();
    }
  };

  /* CONFIRMAMOS ENVIAR EL CORREO*/
  const confirmSendMail = async () => {
      if (seguroToDelete !== null) {
        const seguroFind:any= seguros?.find(p => p.idSeguro === seguroToDelete);
        await sendMailPdfSafeLink(seguroFind,userNew.idUsuario,emails);
        closeDeleteModal();
      }
  };

  /* CONFIRMAMOS ENVIAR LA SOLICITUD A SAFELINK*/
  const confirmSendSolicitud = async () => {
      if (seguroToDelete !== null) {
        await sendSolicitudSafeLink(seguroToDelete,userNew.idUsuario);
        closeDeleteModal();
      }
  };

  /* CONFIRMAMOS CERTIFICAR LA SOLICUTUD CON SAFELINK*/
  const confirmCertificarSolicitud = async () => {
      if (seguroToDelete !== null) {
        const seguroFind:any= seguros?.find(p => p.idSeguro === seguroToDelete);
        await updateCertificarSeguro(seguroFind,userNew.idUsuario);
        closeDeleteModal();
      }
  };

  /* CONFIRMAMOS ENVIAR LA SOLICITUD A FACTURAR*/
  const confirmSolicitudFacturar = async () => {
      if (selectedIds.length>0) {
        await sendSolcitudFactura(selectedIds);
        setSelectedIds([])
        setIdClienteFactura(null)
        closeDeleteModal();
      }
  };

  const handleDownloadFile = () => {
    // URL del archivo a descargar (puede ser una URL externa o un archivo local)
    const fileUrl = '/documents/base/formato_solicitud.xlsx'; // Reemplaza con tu URL
    const fileName = 'formato_solicitud.xlsx'; // Nombre que tendrá el archivo descargado

    // Crear un enlace temporal
    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = fileName; // Establece el nombre del archivo
    document.body.appendChild(link);
    link.click(); // Simula el clic en el enlace
    document.body.removeChild(link); // Limpia el DOM
  };

  useEffect(() => {
      //ACTIVAN LAS ALERTAS DE MENSAJES DE ACCION 
      if(userNew.idPerfilU!==3){
        getSeguro();
      }else{
        getMisSeguro(Number(userNew.idUsuario));
      }

      if(alert){
        const timer=setTimeout(() => {
          clearAlert();
        }, 3000);
        return ()=> clearTimeout(timer);
      }
  }, [alert, clearAlert]);

  //PRUEBA
  /* useEffect(() => {
      loginSicofi()
  }, []); */

  const botones = [
    {
      visible: userNew.btnCargaSafeLinkU == 1,
      title: "Solicitud de carga",
      onClick: () => openModalSeleccion(17980),
      content: <Icon icon="ic:baseline-local-shipping" width={26} />,
    },
    {
      visible: userNew.btnCargaDeducibleSafeLinkU == 1,
      title: "Solicitud de carga",
      onClick: () => openModalSeleccion(18013),
      content: <Icon icon="ic:baseline-local-shipping" width={26} />,
    },
    {
      visible: userNew.btnContenedorSafeLinkU == 1,
      title: "Solicitud de contenedor",
      onClick: () => openModalSeleccion(18018),
      content: <Icon icon="ph:shipping-container-fill" width={26} />,
    },
  ].filter((b) => b.visible);

  //INICIAMOS SESION EN SAFELINK SOLO PARA OBTENER LAS SUMAS ASEGURADAS DE LOS CONTENEDORES
  /* useEffect(()=>{
    if(userNew.idPerfilU!=3){
      loginSafeLinkPersonalSac(Number(userNew.idUsuario))
    }else{
      loginSafeLinkPersonalCliente()
    }
  },[]);  */

  return (
    <>
      {/* CUERPO DE PAGINA */}
      {/* <TitleIconCard title="Seguros" onDownload={handleDownload} > */}
        <div className="border rounded-xl border-ld overflow-hidden bg-white shadow-sm">
          <div className="flex justify-between items-center border-b border-ld px-6 py-4">
            <h5 className="text-xl font-semibold">Solicitudes de seguro</h5>
          </div>
          
          <div className="p-5 bg-gray-100 border-b">
              {/* Filtering Inputs */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
                    <div className="w-full">
                      <Input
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
                          id="numOperacionSafeLinkSeg"
                          type="text"
                          name="numOperacionSafeLinkSeg"
                          placeholder="Certificado"
                          value={filters.numOperacionSafeLinkSeg}
                          onChange={(e) => setFilters(prev => ({ ...prev, numOperacionSafeLinkSeg: e.target.value }))}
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
          </div>
          <div className="overflow-x-auto relative max-w-full">
            <table className="w-max table-auto">
              <thead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <th
                        key={header.id}
                        className={`text-base text-ld font-semibold text-center border-b border-ld px-2 py-3 
                          ${
                            header.column.id === "idSeguro"
                              ? "sticky right-0 bg-white z-0 border-l"
                              : ""
                          }`
                        }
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
                  <tr key={row.id} className={
                    facturaMap[
                      Number(row.original.idEstatusSeg)
                    ] || ""
                  }>
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className={`
                        whitespace-nowrap px-2
                        ${
                          cell.column.id === "idSeguro"
                            ? "sticky right-0 bg-white z-0 border-l"
                            : ""
                        }
                      `}>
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
      {/* </TitleIconCard> */}

      {/* BOTON AGREGAR REGISTRO */}
      {/* <Button className="h-14 w-14 flex justify-center items-center fixed bottom-6 end-6  rounded-full hover:bg-primaryemphasis" color={"success"} onClick={openModalSeleccion} >
        <IconPlus />
      </Button> */}


<button
    className={ selectedIds.length > 0 ? 'fixed bottom-6 left-72 z-50 h-14 w-14 bg-[rgb(0,88,151)] hover:bg-[rgb(0,70,120)] rounded-full shadow-lg border border-white/10 text-white flex items-center justify-center' : 'hidden'}
    onClick={() =>openDeleteModal(0,5)}
>
    <Icon
        icon="ic:baseline-fact-check"
        width={28}
    />

    {selectedIds.length > 0 && (
        <span
            className="
                absolute -top-1 -right-1 h-6 min-w-6 px-1 rounded-full bg-red-600 text-white text-xs font-bold flex items-center justify-center
            "
        >
            {selectedIds.length}
        </span>
    )}
</button>
      

      <div className="fixed bottom-6 right-6 z-50">
        <div
          className="
            flex h-14 w-36 overflow-hidden rounded-full
            bg-[rgb(0,88,151)]
            shadow-lg
            border border-white/10
          "
        >
          {
            userNew.idPerfilU!==3
              ? <>
                {/* BOTON CARGA */}
                <button
                  className="
                    flex-1
                    rounded-l-full
                    flex items-center justify-center
                    text-white
                    transition-all duration-300
                    hover:bg-[rgb(244,114,36)]
                    active:scale-95
                  "
                  title="Solicitud de carga"
                  onClick={()=>openModalSeleccion(17980)}
                >
                  <Icon icon='ic:baseline-local-shipping' className="text-base me-1" width={26} />
                </button>

                <div className="w-px bg-white/20 self-stretch my-2" />

                {/* BOTON CARGA DEDUCIBLE 0% */}
                <button
                  className="
                    flex-1
                    flex items-center justify-center
                    text-white
                    transition-all duration-300
                    hover:bg-[rgb(244,114,36)]
                    active:scale-95
                  "
                  title="Solicitud de carga deducible 0%"
                  onClick={()=>openModalSeleccion(18013)}
                >
                  0%
                </button>

                <div className="w-px bg-white/20 self-stretch my-2" />

                {/* BOTON CONTENEDOR */}
                <button
                  className="
                    flex-1
                    rounded-r-full
                    flex items-center justify-center
                    text-white
                    transition-all duration-300
                    hover:bg-[rgb(244,114,36)]
                    active:scale-95
                  "
                  title="Solicitud de contenedor"
                  onClick={()=>openModalSeleccion(18018)}
                >
                  <Icon icon='ph:shipping-container-fill' className="text-base me-1" width={26} />
                </button>
              </>
              : <>
                {botones.map((boton, index) => {
                  const esPrimero = index === 0;
                  const esUltimo = index === botones.length - 1;
                  const soloUno = botones.length === 1;

                  return (
                    <React.Fragment key={`${boton.title}-${index}`}>
                      <button
                        title={boton.title}
                        onClick={boton.onClick}
                        className={`
                          flex-1
                          flex items-center justify-center
                          text-white
                          transition-all duration-300
                          hover:bg-[rgb(244,114,36)]
                          active:scale-95
                          ${soloUno ? "rounded-full" : ""}
                          ${esPrimero && !soloUno ? "rounded-l-full" : ""}
                          ${esUltimo && !soloUno ? "rounded-r-full" : ""}
                        `}
                      >
                        {boton.content}
                      </button>

                      {!esUltimo && (
                        <div className="w-px bg-white/20 self-stretch my-2" />
                      )}
                    </React.Fragment>
                  );
                })}
              </>
          }

        </div>
      </div>

      {/* MODAL PARA SELECCIONAL PROVEEDOR*/}
      {/* <Modal show={isModalOpenSeleccion} size={'3xl'} onClose={closeModalSeleccion} >
        <Modal.Header className="pb-0">
          <div className="grid grid-cols-12 gap-6">
            <div className="md:col-span-12 col-span-12">
              Seleccion de proveedor
            </div>
          </div>
        </Modal.Header>
        <Modal.Body>
          <FormSeleccion onCloseSeleccion={closeModalSeleccion} />
        </Modal.Body>
      </Modal> */}
      
      {/* MODAL PARA AGREGAR SOLICITUD DE MERCANCIA*/}
      <Modal show={isModalOpenMercancia} size={'7xl'} onClose={closeModalMercancia} >
        <Modal.Header className="pb-0">
          <div className="grid grid-cols-12 gap-6">
            <div className="md:col-span-4 col-span-12">
              {editingSeguro ? 'Editar una solicitud de seguro' : 'Agregar una solicitud de seguro'}
            </div>
            <div className="md:col-span-1 col-span-12">
              <Button color="gray" title="Descargar formato de solicitud" onClick={handleDownloadFile}><Icon icon={'ic:round-file-download'} /></Button>
            </div>
          </div>
        </Modal.Header>
        <Modal.Body>
          <FormSeguroMercanciaSafe idTipoSolicitud={idTipoSolicitud} seguroMerToEdit={editingSeguro} onClose={closeModalMercancia} />
        </Modal.Body>
      </Modal>

      {/* MODAL PARA AGREGAR SOLICITUD DE CONTENEDOR*/}
      <Modal show={isModalOpenContenedor} size={'7xl'} onClose={closeModalContenedor} >
        <Modal.Header className="pb-0">
          <div className="grid grid-cols-12 gap-6">
            <div className="md:col-span-4 col-span-12">
              {editingSeguro ? 'Editar una solicitud de seguro' : 'Agregar una solicitud de seguro'}
            </div>
            <div className="md:col-span-1 col-span-12">
              <Button color="gray" title="Descargar formato de solicitud" onClick={handleDownloadFile}><Icon icon={'ic:round-file-download'} /></Button>
            </div>
          </div>
        </Modal.Header>
        <Modal.Body>
          <FormSeguroContenedorSafe idTipoSolicitud={idTipoSolicitud} seguroConToEdit={editingSeguro} onClose={closeModalContenedor} /> 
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
                {tipoPregunta===1
                  ? '¿Estás seguro que deseas eliminar el registro?'
                  : tipoPregunta===2
                    ? '¿Estás seguro que deseas enviar el certificado por correo?'
                    : tipoPregunta===3
                      ? '¿Estás seguro que deseas enviar la solicitud a SafeLink?'
                      : tipoPregunta===4
                        ? '¿Estás seguro que deseas certificar la solicitud con SafeLink?'
                        : '¿Estás seguro que deseas enviar la solicitud para facturar?'
                }
            </h3>
            
            {
              tipoPregunta==2
                ? <>
                  <div className="md:col-span-6 col-span-12 pb-3">
                    <label htmlFor="" className="mb-2 block capitalize text-black">
                        Agregar correos adicionales:
                    </label>
                    <EmailTagsInput
                      value={emails}
                      onChange={setEmails}
                    />
                  </div>
                </>
                
                : null
            }
            

            <div className="flex justify-center gap-4">
                {tipoPregunta===1
                  ? <Button color="failure" onClick={confirmDelete} disabled={loading}>
                      Si, eliminar
                  </Button>
                  : tipoPregunta===2
                    ? <Button color="success" onClick={confirmSendMail} disabled={loading}>
                        Si, enviar
                    </Button>
                    : tipoPregunta===3
                      ? <Button color="success" onClick={confirmSendSolicitud} disabled={loading}>
                          Si, enviar
                      </Button>
                      : tipoPregunta===4
                        ? <Button color="success" onClick={confirmCertificarSolicitud} disabled={loading}>
                            Si, certificar
                        </Button>
                        : <Button color="success" onClick={confirmSolicitudFacturar} disabled={loading}>
                            Si, enviar
                        </Button>
                }
                <Button color="gray" onClick={closeDeleteModal}>
                No, cancelar
                </Button>
            </div> 
            </div>
        </Modal.Body>   
      </Modal>


{/* RESPALDO MODAL ELIMINAR */}
      {/* <Modal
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
                {tipoPregunta===1
                  ? '¿Estás seguro que deseas eliminar el registro?'
                  : tipoPregunta===2
                    ? '¿Estás seguro que deseas reenviar el correo?'
                    : '¿Estás seguro que deseas enviar la solicitud a SafeLink?'
                }
            </h3>

            <div className="flex justify-center gap-4">
                {tipoPregunta===1
                  ? <Button color="failure" onClick={confirmDelete} disabled={loading}>
                      Si, eliminar
                  </Button>
                  : tipoPregunta===2
                    ? <Button color="success" onClick={confirmSendMail} disabled={loading}>
                        Si, enviar
                    </Button>
                    : <Button color="success" onClick={confirmSendSolicitud} disabled={loading}>
                        Si, enviar
                    </Button>
                }
                <Button color="gray" onClick={closeDeleteModal}>
                No, cancelar
                </Button>
            </div> 
            </div>
        </Modal.Body>   
      </Modal> */}

      {/* VISTA PREVIA SEGURO CONTENEDOR */}
      <Transition show={openVistaRepContenedor}>
        {/* Backdrop */}
        <TransitionChild>
          <div
            className='fixed inset-0 bg-black/30 transition duration-300 data-[closed]:opacity-0'
            onClick={() => setOpenVistaRepContenedor(false)}
          />
        </TransitionChild>

        <TransitionChild>
          <div className='fixed inset-y-0 z-[50] left-0 w-[1000px] bg-white dark:bg-dark transition duration-300 data-[closed]:-translate-x-full p-4'>
            <VistaPreviaContenedor seguroDetalle={seguroDetalle} />
          </div>
        </TransitionChild>
        
      </Transition>

      {/* VISTA PREVIA SEGURO MERCANCIA */}
      <Transition show={openVistaRepMercancia}>
        {/* Backdrop */}
        <TransitionChild>
          <div
            className='fixed inset-0 bg-black/30 transition duration-300 data-[closed]:opacity-0'
            onClick={() => setOpenVistaRepMercancia(false)}
          />
        </TransitionChild>

        <TransitionChild>
          <div className='fixed inset-y-0 z-[50] left-0 w-[1000px] bg-white dark:bg-dark transition duration-300 data-[closed]:-translate-x-full p-4'>
            <VistaPreviaMercancia seguroDetalle={seguroDetalle} />
          </div>
        </TransitionChild>
        
      </Transition>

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