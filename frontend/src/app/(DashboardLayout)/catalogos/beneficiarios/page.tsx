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
import { Badge, Button, Modal } from "flowbite-react";
import {
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconInfoCircle,
  IconPlus,
} from "@tabler/icons-react";
import { useBeneficiarioStore } from "./context";
import {tipoDataBeneficiario} from './type/type-beneficiario'
import FormBeneficiario from "./components/form-beneficiario";
import { Icon } from "@iconify/react/dist/iconify.js";
import { Omit } from "lodash";
import { useSessionStore } from "@/app/auth/context";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import GlobalAlert from "@/hooks/globalAlert";
import { useHomeStore } from "../../home/context";
import ModalHeader from "@/app/components/modal-header/modal-header";
const columnasBeneficiarios = createColumnHelper<tipoDataBeneficiario>();

const statusOptions:{ [key: number]: string } = {
   1: "Activo",
   2: "Pendiente",
   3: "Pendiente",
   4: "Cancelado",
};

const statusColorMapping: { [key: number]: string } = {
  1: "success",
  2: "primary",
  3: "warning",
  4: "error",
};


function page() {
  const {beneficiarios,getBeneficiario,getMisBeneficiario,deleteBeneficiario,deducibleBeneficiarioSafelink}=useBeneficiarioStore();
  
  const { loading } = useHomeStore();

  const [editingBeneficiario,setEditingBeneficiario]=useState<Omit<tipoDataBeneficiario,'acciones'> | null>(null);
  const [isDeleteModalOpen,setIsDeleteModalOpen]=useState(false);
  const [beneficiarioToDelete,setBeneficiarioToDelete]=useState<number | null>(null);
  const [tipoPregunta,setTipoPregunta]=useState<number>(0);
  //const [idBeneficiarioSafeLink,setIdBeneficiarioSafeLink]=useState<number | null>(null);
  const [isModalOpen,setIsModalOpen]=useState(false);
  const [columnFilters, setColumnFilters] = React.useState([]);
  const [filters, setFilters] = useState<{ [key: string]: string }>({
          nomClienteBase: '',
          nomBeneficiario: '',
          rfcB: '',
          correoB: '',
      }); 

  const {user}=useSessionStore();

  /* DEFINIMOS LAS COLUMNAS CON DATOS Y CABECERAS */
  let columns:any=[]
  {
    user?.idPerfilU!==3
    ? columns = useMemo(() => [
        columnasBeneficiarios.accessor("nomBeneficiario", {
          cell: (info) => (
            <div className={`min-w-[100px]`}>
                <h6 className="text-[11px]">{info.row.original.nomBeneficiario}</h6>
                <p className="text-[11px]">{info.row.original.nomClienteBase}</p>
            </div>
          ),
          header: () => <div className="min-w-[150px] text-[13px]">Beneficiario / Cliente base</div>,
        }),
        columnasBeneficiarios.accessor("rfcB", {
          cell: (info) => (
            <div className={`min-w-[130px]`}>
                <h6 className="text-[11px]">{info.row.original.rfcB}</h6>
                <p className="text-[11px]">{info.row.original.correoB}</p>
            </div>
          ),
          header: () => <div className="min-w-[100px] text-[13px]">RFC / Correo</div>,
        }),
        columnasBeneficiarios.accessor("isDeducibleSafelink", {
          cell: (info) => (
            <div className={`min-w-[130px] flex justify-center`}>
              <Badge
                color={
                  info.getValue()
                  ? 'success'
                  : 'error'
                }
                className="capitalize"
              >
                {
                  info.getValue()
                  ? 'Activado'
                  : 'Desactivado'
                }
              </Badge>
            </div>
          ),
          header: () => <div className="min-w-[100px] text-[13px]">Deducible 0%</div>,
        }),
        columnasBeneficiarios.accessor("idEstatusB", {
          cell: (info:any) => (
            <div className={`min-w-[130px] flex justify-center`}>
              <Badge
                color={`light${statusColorMapping[info.getValue()]}`}
                className="capitalize"
              >
                {`${statusOptions[info.getValue()]}`} 
              </Badge>
            </div>
          ),
          header: () => <div className="min-w-[130px] text-[13px]">Estatus</div>,
        }),
        columnasBeneficiarios.accessor("idBeneficiario", {
          cell: (info:any) => (
            <>
            <div className={'flex flex-wrap items-center justify-center gap-1 w-[150px]'}>
              {/* BOTON PARA DEDUCIBLE 0% */}
              <button
                onClick={()=>{
                  openDeleteModal(info.getValue(),2);
                }}
                className={info.row.original.deducibleSafelink ? "text-success mr-2" : "hover:text-success mr-2"}
                title={info.row.original.deducibleSafelink ? 'Desactivar deducible 0%' : 'Activar deducible 0%'}
              >
                <Icon icon='ic:baseline-security' className="text-base me-1" width={24} />
              </button>

              {/* BOTON PARA EDITAR */}
              <button
                onClick={()=>{
                  openEditModal(info.getValue());
                }}
                className="hover:text-primary mr-2"
                title="Editar"
              >
                <Icon icon='ic:baseline-border-color' className="text-base me-1" width={24} />
              </button>

              {/* BOTON PARA ELIMINAR */}
              <button
                onClick={() =>openDeleteModal(info.getValue(),1)}
                className="hover:text-error"
                title="Eliminar"
              >
                <Icon icon='ic:baseline-delete-forever' className="text-base me-1" width={24} />
              </button>
            </div>
            </>
          ),
          header: () => <div className={'w-[150px] text-[13px] text-center'}>Acciones</div>,
        }),
      ], [user,beneficiarios])
    : columns = useMemo(() => [
        columnasBeneficiarios.accessor("nomBeneficiario", {
          cell: (info) => (
            <div className={`min-w-[100px]`}>
                <h6 className="text-[11px]">{info.row.original.nomBeneficiario}</h6>
                <p className="text-[11px]">{info.row.original.nomClienteBase}</p>
            </div>
          ),
          header: () => <div className="min-w-[150px] text-[13px]">Beneficiarios</div>,
        }),
        columnasBeneficiarios.accessor("rfcB", {
          cell: (info) => (
            <div className={`min-w-[100px]`}>
                <h6 className="text-[11px]">{info.row.original.rfcB}</h6>
                <p className="text-[11px]">{info.row.original.correoB}</p>
            </div>
          ),
          header: () => <div className="min-w-[100px] text-[13px]">Beneficiarios</div>,
        }),
        columnasBeneficiarios.accessor("idEstatusB", {
          cell: (info:any) => (
            <div className={`min-w-[130px] flex justify-center`}>
              <Badge
                color={`light${statusColorMapping[info.getValue()]}`}
                className="capitalize"
              >
                {`${statusOptions[info.getValue()]}`} 
              </Badge>
            </div>
          ),
          header: () => <div className="min-w-[130px] text-[13px]">Estatus</div>,
        }),
        columnasBeneficiarios.accessor("idBeneficiario", {
          cell: (info:any) => (
            <>
            <div className={'flex flex-wrap items-center justify-center gap-1 w-[150px]'}>
              {/* BOTON PARA EDITAR */}
              <button
                onClick={()=>{
                  openEditModal(info.getValue());
                }}
                className="hover:text-primary mr-2"
                title="Editar"
              >
                <Icon icon='ic:baseline-border-color' className="text-base me-1" width={24} />
              </button>

              {/* BOTON PARA ELIMINAR */}
              <button
                onClick={() =>openDeleteModal(info.getValue(),1)}
                className="hover:text-error"
                title="Eliminar"
              >
                <Icon icon='ic:baseline-delete-forever' className="text-base me-1" width={24} />
              </button>
            </div>
            </>
          ),
          header: () => <div className={'w-[150px] text-[13px] text-center'}>Acciones</div>,
        }),
      ], [user,beneficiarios])
  }
  

  //FILTROS PARA BUSCAR DATOS EN TABLA
  const filteredData = useMemo(() => {
      return beneficiarios.filter(item => {
          return Object.keys(filters).every(key => {
            
              const filterValue = filters[key].toLowerCase();
              if (!filterValue) return true;

              if(key === "nomClienteBase"){
                  return (
                  item.nomClienteBase?.toLowerCase().includes(filterValue)
                  );
              }else if(key === "nomBeneficiario"){
                  return (
                  item.nomBeneficiario?.toLowerCase().includes(filterValue) ||
                  item.rfcB?.toLowerCase().includes(filterValue)
                  );
              }else if(key === "correoB"){
                  return (
                  item.correoB?.toLowerCase().includes(filterValue)
                  );
              }
          });
      });
  }, [beneficiarios, filters]); 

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
  });

  /* CERRAMOS LA VENTANA MODAL DE ADD */
  const openAddModal = () => {
    setEditingBeneficiario(null);
    setIsModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE UPDATE */
  const openEditModal = (id:number) => {
    const beneficiarioEdit:any=beneficiarios.find((beneficiario)=>(beneficiario.idBeneficiario===id));
    setEditingBeneficiario(beneficiarioEdit)
    setIsModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE ADD/UPDATE */
  const closeModal=()=>{
    setIsModalOpen(false);
    setEditingBeneficiario(null);
  }

  /* ABRIMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const openDeleteModal = (id: number,tipoPregunta:number) => {
    setBeneficiarioToDelete(id);
    setTipoPregunta(tipoPregunta);
    setIsDeleteModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setBeneficiarioToDelete(null);
    setTipoPregunta(0);
  };

  /* CONFIRMAMOS EL ELIMINAR REGISTRO */
  const confirmDelete = async () => {
    if (!user) return;

    if (beneficiarioToDelete !== null) {
      await deleteBeneficiario(beneficiarioToDelete);
      closeDeleteModal();
    }
  };

  /* CONFIRMAMOS EL PROCESO DE DEDUCIBLE 0% */
  const confirmDeducible = async () => {
    if (!user) return;

    if (beneficiarioToDelete !== null) {
      await deducibleBeneficiarioSafelink(beneficiarioToDelete);
      closeDeleteModal();
    }
  };

  useEffect(()=>{

    if (!user) return;

    /* CARGAMOS LA LISTA DE REGISTROS */
    if(user.idPerfilU!==3){
      getBeneficiario();
    }else{
      getMisBeneficiario(Number(user.idUsuario));
    }
  },[user]);

  if (!user) return null;

  return (
    <>
      {/* CUERPO DE PAGINA */}
      {/* <TitleIconCard title="Beneficiarios" onDownload={handleDownload}> */}
        <div className="border rounded-xl border-ld overflow-hidden bg-white shadow-sm">
          <div className="flex justify-between items-center border-b border-ld px-6 py-4">
            <h5 className="text-xl font-semibold">Beneficiarios</h5>
          </div>
          
          <div className="p-5 bg-gray-100 border-b">
              {/* Filtering Inputs */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                    <div className="w-full">
                      <input
                          id="nomClienteBase"
                          type="text"
                          name="nomClienteBase"
                          placeholder="Cliente base"
                          value={filters.nomClienteBase}
                          onChange={(e) => setFilters(prev => ({ ...prev, nomClienteBase: e.target.value }))}
                          className="form-control-input"

                      />
                  </div>
                  <div className="w-full">
                      <input
                          id="nomBeneficiario"
                          type="text"
                          name="nomBeneficiario"
                          placeholder="Beneficiario/RFC"
                          value={filters.nomBeneficiario}
                          onChange={(e) => setFilters(prev => ({ ...prev, nomBeneficiario: e.target.value }))}
                          className="form-control-input"
                      />
                  </div>
                  <div className="w-full">
                      <input
                          id="correoB"
                          type="text"
                          name="correoB"
                          placeholder="Correo"
                          value={filters.correoB}
                          onChange={(e) => setFilters(prev => ({ ...prev, correoB: e.target.value }))}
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
                            header.column.id === "idBeneficiario"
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
                  <tr key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className={`
                        whitespace-nowrap px-2
                        ${
                          cell.column.id === "idBeneficiario"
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
      <Button className="h-14 w-14 flex justify-center items-center fixed bottom-6 end-6  rounded-full hover:bg-primaryemphasis" color={"success"} onClick={openAddModal} >
        <IconPlus />
      </Button>

      {/* MODAL PARA AGREGAR O EDITAR */}
      <Modal show={isModalOpen} size="4xl" onClose={closeModal} >
        <ModalHeader 
          icon="solar:buildings-2-outline"
          title={editingBeneficiario ? 'Editar un beneficiario ' : 'Agregar un beneficiario '}
          description="Administra la información de los beneficiarios." 
        />
        <Modal.Body>
          <FormBeneficiario beneficiarioToEdit={editingBeneficiario} onClose={closeModal} />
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
                  : '¿Estás seguro que deseas des/habilidar el deducible 0% para este beneficiario?'
              }
            </h3>
            <div className="flex justify-center gap-4">
              {
                tipoPregunta==1
                  ? <Button color="failure" onClick={confirmDelete}>
                    Si, eliminar
                  </Button>
                  : <Button color="success" onClick={confirmDeducible}>
                    Si, des/habilitar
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
      <GlobalAlert />

      {/* MODAL LOADING */}
      <LoadingModal loading={loading} />
    </>
  );
}

export default page;