"use client";
import React, { useEffect, useMemo, useState } from 'react'
import CardBox from "@/app/components/shared/CardBox";
import { Icon } from '@iconify/react/dist/iconify.js';
import { Alert, Badge, Button, Checkbox, Modal, Table, TextInput, Tooltip } from 'flowbite-react';
import Link from 'next/link';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { tipoDataCotizacion } from './type/type-cotizacion';
import { formatearComoPesos, formatToDate, formatToDateTime } from '@/app/api/globalFetcher';
import { useCotizacionStore } from './context';
import { useSessionStore } from '@/app/auth/context';
import { IconChevronLeft, IconChevronRight, IconChevronsLeft, IconChevronsRight, IconInfoCircle, IconPlus } from '@tabler/icons-react';
import FormCotizacion from './components/form-cotizacion';
import LoadingModal from '@/app/components/modal-loading/modal-loading';
const columnasCotizaciones = createColumnHelper<tipoDataCotizacion>();

const statusOptions:{ [key: number]: string } = {
   0: "Cancelado",
   1: "Pendiente",
   2: "Enviado",
   3: "Procesada",
};

const statusColorMapping: { [key: number]: string } = {
  0: "error",
  1: "warning",
  2: "success",
  3: "success",
};


function List() {
    const {cotizaciones,loading,error,alert,getCotizacion,getMisCotizaciones,updateCotizacion,deleteCotizacion,clearAlert,sendMailCotizacion,downloadPdf}=useCotizacionStore();
    const [editingCotizacion,setEditingCotizacion]=useState<tipoDataCotizacion | null>(null);
    const [isDeleteModalOpen,setIsDeleteModalOpen]=useState(false);
    const [cotizacionToDelete,setCotizacionToDelete]=useState<number | null>(null);
    const [isModalOpen,setIsModalOpen]=useState(false);
    const [tipoPregunta,setTipoPregunta]=useState(1);
    const [searchTerm, setSearchTerm] = useState("");
    const [activeTab, setActiveTab] = useState(-1);
    const [columnFilters, setColumnFilters] = React.useState([]);
    /* const [filters, setFilters] = useState<{ [key: string]: string }>({
        nomVehiculo: '',
    });  */
    const {user}=useSessionStore();
    const userNew=JSON.parse(user);

    /* DEFINIMOS LAS COLUMNAS CON DATOS Y CABECERAS */
    const columns = [
    columnasCotizaciones.accessor("folioCot", {
        cell: (info) => (
            <div className="truncate line-clamp-2">
                <h6 className="text-[13px]">{info.row.original.folioCot}</h6>
                <p className="text-[12px]">{formatToDate(info.row.original.fechaAltaCot)}</p>
            </div>
        ),
        header: () => <span>Folio</span>,
    }),
    columnasCotizaciones.accessor("idTipoCotizacionCot", {
        cell: (info) => (
        <p className="flex items-center gap-1 text-darklink dark:text-bodytext text-sm">
            {info.getValue()===1
                ? <>
                    <Icon icon='ic:baseline-local-shipping' className="text-base me-1" width={24} />
                    DE CARGA
                </> 
                : info.getValue()===2
                    ? <>
                        <Icon icon='ph:shipping-container-fill' className="text-base me-1" width={24} />
                        DE CONTENEDOR
                    </>
                    : <>
                        <Icon icon='mdi:shield-check-outline' className="text-base me-1" width={24} />
                        INTEGRAL
                    </>
            }
        </p>
        ),
        header: () => <span>Tipo</span>,
    }),
    columnasCotizaciones.accessor("nomClienteCot", {
        cell: (info) => (
        <p className="text-darklink dark:text-bodytext text-sm">
            {info.getValue()}
        </p>
        ),
        header: () => <span>Cliente</span>,
    }),
    columnasCotizaciones.accessor("sumaAseguradaCot", {
        cell: (info) => (
        <p className="text-darklink dark:text-bodytext text-sm">
            {!info.getValue()
                ? 'NO APLICA'
                : formatearComoPesos(Number(info.getValue()))
            }
        </p>
        ),
        header: () => <span>Suma asegurada</span>,
    }),
    columnasCotizaciones.accessor("idEstatusCot", {
        cell: (info:any) => (
        <Badge
            color={`light${statusColorMapping[info.getValue()]}`}
            className="capitalize"
        >
            {`${statusOptions[info.getValue()]}`} 
        </Badge>
        ),
        header: () => <span>Estatus</span>,
    }),
    columnasCotizaciones.accessor("idCotizacion", {
        cell: (info:any) => (
        <>
            <button
                onClick={() =>downloadPdf(info.getValue())}
                className="hover:text-warning mr-2"
                title="Descargar"
            >
                <Icon icon='ic:baseline-download' className="text-base me-1" width={24} />
            </button>

            <button
                onClick={() =>openDeleteModal(info.getValue(),2)}
                className="hover:text-success mr-2"
                title="Enviar por email"
                disabled={info.row.original.correoContactoCot ? false : true}
            >
                <Icon icon='ic:baseline-attach-email' className="text-base me-1" width={24} />
            </button>

            {
                info.row.original.idEstatusCot===1
                    ?   <> 
                        <button
                            onClick={()=>{
                                openEditModal(info.getValue());
                            }}
                            className="hover:text-primary mr-2"
                            title="Editar"
                        >
                            <Icon icon='ic:baseline-border-color' className="text-base me-1" width={24} />
                        </button>

                        <button
                            onClick={() =>openDeleteModal(info.getValue(),1)}
                            className="hover:text-error"
                            title="Eliminar"
                        >
                            <Icon icon='ic:baseline-delete-forever' className="text-base me-1" width={24} />
                        </button>
                        </>
                    : null
            }
            
        </>
        ),
        header: () => <span>Acciones</span>,
    }),
    ]; 

    //FILTROS PARA BUSCAR DATOS EN TABLA
    const filteredData = useMemo(() => {
        return cotizaciones.filter(item => {

            // BUSQUEDA GENERAL EN TODOS LOS CAMPOS
            const searchValue = searchTerm.toLowerCase();

            const coincideBusqueda = Object.values(item).some(value =>
                String(value ?? '')
                    .toLowerCase()
                    .includes(searchValue)
            );

            // FILTRO POR ESTATUS
            const coincideEstatus = activeTab !==-1
                ? item.idEstatusCot === activeTab
                : cotizaciones;

            return coincideBusqueda && coincideEstatus;
        });
    }, [cotizaciones, searchTerm, activeTab]);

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

    const handleTabClick = (tabName: number) => {
        setActiveTab(tabName);
    };

    // Calculate the counts for different statuses
    const totalCotizaciones = cotizaciones.length;
    const cotizacionesPendientes = cotizaciones.filter(
        (item) => item.idEstatusCot === 1
    ).length;
    const cotizacionesEnviadas = cotizaciones.filter(
        (item) => item.idEstatusCot === 2
    ).length; 
    const cotizacionesProcesadas = cotizaciones.filter(
        (item) => item.idEstatusCot === 3
    ).length; 


    /* CERRAMOS LA VENTANA MODAL DE ADD */
    const openAddModal = () => {
        setEditingCotizacion(null);
        setIsModalOpen(true);
    };

    /* CERRAMOS LA VENTANA MODAL DE UPDATE */
    const openEditModal = (id:any) => {
        const cotizacionEdit:any=cotizaciones.find((cotizacion)=>(cotizacion.idCotizacion===id));
        setEditingCotizacion(cotizacionEdit)
        setIsModalOpen(true);
    };

    /* CERRAMOS LA VENTANA MODAL DE ADD/UPDATE */
    const closeModal=()=>{
        setIsModalOpen(false);
        setEditingCotizacion(null);
    }

    /* ABRIMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
    const openDeleteModal = (id: number,tipoProceso:number) => {
        setTipoPregunta(tipoProceso)
        setCotizacionToDelete(id);
        setIsDeleteModalOpen(true);
    };

    /* CERRAMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
    const closeDeleteModal:any = () => {
        setIsDeleteModalOpen(false);
        setCotizacionToDelete(null);
    };

    /* CONFIRMAMOS EL ELIMINAR REGISTRO */
    const confirmDelete = async () => {
        if (cotizacionToDelete !== null) {
        await deleteCotizacion(cotizacionToDelete);
        closeDeleteModal();
        }
    };

    /* CONFIRMAMOS ENVIAR EL CORREO*/
    const confirmSendMail = async () => {
        if (cotizacionToDelete !== null) {
        await sendMailCotizacion(cotizacionToDelete);
        closeDeleteModal();
        }
    };

    useEffect(()=>{

        /* CARGAMOS LA LISTA DE REGISTROS */
        userNew.idPerfilU===1
         ? getCotizacion()
         : getMisCotizaciones(Number(userNew.idUsuario))
    
        /* ACTIVAN LAS ALERTAS DE MENSAJES DE ACCION */
        if(alert){
          const timer=setTimeout(() => {
          clearAlert();
        }, 3000);
        return ()=> clearTimeout(timer);
        }
      },[alert,clearAlert]);

    return (
        <>
            <CardBox>
                <div className="overflow-x-auto">
                    <div className="flex justify-between overflow-x-auto gap-6 ">
                        {/* Summary sections */}
                        <div
                        className={`flex gap-3 items-center sm:w-3/12 w-full mb-2 cursor-pointer p-5 rounded-lg hover:bg-muted dark:hover:bg-darkmuted ${
                            activeTab == -1 ? "bg-muted dark:bg-darkmuted" : null
                        }   `}
                        onClick={() => handleTabClick(-1)}
                        >
                        <div className="h-14 w-14 rounded-full border-2 border-primary text-primary flex justify-center items-center">
                            <Icon icon="solar:tag-horizontal-broken" height={25} />
                        </div>
                        <div>
                            <h5 className="text-base">Total</h5>
                            <p className="text-darklink">{totalCotizaciones} cotizaciones</p>
                            {/* <h6 className="text-sm">$46,218.04</h6> */}
                        </div>
                        </div>
                        <div
                        className={`flex gap-3 items-center sm:w-3/12 w-full mb-2 cursor-pointer p-5 rounded-lg hover:bg-muted dark:hover:bg-darkmuted ${
                            activeTab == 3 ? "bg-muted dark:bg-darkmuted" : null
                        }`}
                        onClick={() => handleTabClick(3)}
                        >
                        <div className="h-14 w-14 rounded-full border-2 border-secondary text-secondary flex justify-center items-center">
                            <Icon icon="ic:baseline-check-circle-outline" height={25} />
                        </div>
                        <div>
                            <h5 className="text-base">Procesadas</h5>
                            <p className="text-darklink">{cotizacionesProcesadas} cotizaciones</p>
                            {/* <h6 className="text-sm">$13,825.05</h6> */}
                        </div>
                        </div>
                        <div
                        className={`flex gap-3 items-center sm:w-3/12 w-full mb-2 cursor-pointer p-5 rounded-lg hover:bg-muted dark:hover:bg-darkmuted ${
                            activeTab == 2 ? "bg-muted dark:bg-darkmuted" : null
                        }`}
                        onClick={() => handleTabClick(2)}
                        >
                        <div className="h-14 w-14 rounded-full border-2 border-success text-success flex justify-center items-center">
                            <Icon icon="solar:shield-up-linear" height={25} />
                        </div>
                        <div>
                            <h5 className="text-base">Enviadas</h5>
                            <p className="text-darklink">{cotizacionesEnviadas} cotizaciones</p>
                            {/* <h6 className="text-sm">$23,110.23</h6> */}
                        </div>
                        </div>
                        <div
                        className={`flex gap-3 items-center sm:w-3/12 w-full mb-2  cursor-pointer p-5 rounded-lg hover:bg-muted dark:hover:bg-darkmuted ${
                            activeTab == 1 ? "bg-muted dark:bg-darkmuted" : null
                        }`}
                        onClick={() => handleTabClick(1)}
                        >
                        <div className="h-14 w-14 rounded-full border-2 border-warning text-warning flex justify-center items-center">
                            <Icon icon="solar:camera-rotate-broken" height={25} />
                        </div>
                        <div>
                            <h5 className="text-base">Pendientes</h5>
                            <p className="text-darklink">{cotizacionesPendientes} cotizaciones</p>
                            {/* <h6 className="text-sm">$4,655.63</h6> */}
                        </div>
                        </div>
                    </div>

                    <div className="sm:flex justify-between my-6">
                        <div>
                            <TextInput
                                id="dis"
                                type="text"
                                className="form-control"
                                placeholder="search"
                                value={searchTerm}
                                icon={() => <Icon icon="solar:magnifer-line-duotone" height={18} />}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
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
                                    className="text-base text-ld font-semibold py-3 text-left border-b border-ld px-4 py-3"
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
                                <td key={cell.id} className="whitespace-nowrap py-3 px-4">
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
            </CardBox>

            {/* BOTON AGREGAR REGISTRO */}
            <Button className="h-14 w-14 flex justify-center items-center fixed bottom-6 end-6  rounded-full hover:bg-primaryemphasis" color={"success"} onClick={openAddModal} >
                <IconPlus />
            </Button>

            {/* MODAL PARA AGREGAR O EDITAR */}
            <Modal show={isModalOpen} size={'4xl'} onClose={closeModal} >
                <Modal.Header className="pb-0">{editingCotizacion ? `Editar la cotizacion con folio: ${editingCotizacion.folioCot}` : 'Crear una cotizacion'}</Modal.Header>
                <Modal.Body>
                <FormCotizacion cotizacionToEdit={editingCotizacion} onClose={closeModal} />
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
                            : '¿Estás seguro que deseas enviar la cotización?'
                        }
                    </h3>
                    <div className="flex justify-center gap-4">
                        {tipoPregunta===1
                            ? <Button color="failure" onClick={confirmDelete} disabled={loading}>
                                Si, eliminar
                            </Button>
                            : <Button color="success" onClick={confirmSendMail} disabled={loading}>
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
    )
}
export default List;
