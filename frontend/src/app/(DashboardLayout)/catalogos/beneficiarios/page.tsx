"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useEffect, useMemo, useState } from "react";
import {
  createColumnHelper,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Badge, Button, Modal } from "flowbite-react";
import {
  IconInfoCircle,
  IconPlus,
} from "@tabler/icons-react";
import { useBeneficiarioStore } from "./context";
import {tipoDataBeneficiario} from './type/type-beneficiario'
import FormBeneficiario from "./components/form-beneficiario";
import { Icon } from "@/lib/iconos";
import { Omit } from "lodash";
import { useSessionStore } from "@/app/auth/context";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import GlobalAlert from "@/hooks/globalAlert";
import { useHomeStore } from "../../home/context";
import ModalHeader from "@/app/components/modal-header/modal-header";
import { PaginacionSac, TablaSac } from "@/app/components/tabla-sac/tabla-sac";
import SectionCard from "@/app/components/section-card-page/section-card";
import { BusquedaRapidaSac, ColumnaFiltro, FiltrosSac, coincideBusqueda } from "@/app/components/tabla-sac/filtro-sac";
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
  const { beneficiarios, getBeneficiario, getMisBeneficiario, deleteBeneficiario, deducibleBeneficiarioSafelink, descargarConstancia } = useBeneficiarioStore(useShallow((s) => ({ beneficiarios: s.beneficiarios, getBeneficiario: s.getBeneficiario, getMisBeneficiario: s.getMisBeneficiario, deleteBeneficiario: s.deleteBeneficiario, deducibleBeneficiarioSafelink: s.deducibleBeneficiarioSafelink, descargarConstancia: s.descargarConstancia })));
  
  const loading = useHomeStore((s) => s.loading);

  const [editingBeneficiario,setEditingBeneficiario]=useState<Omit<tipoDataBeneficiario,'acciones'> | null>(null);
  const [isDeleteModalOpen,setIsDeleteModalOpen]=useState(false);
  const [beneficiarioToDelete,setBeneficiarioToDelete]=useState<number | null>(null);
  const [tipoPregunta,setTipoPregunta]=useState<number>(0);
  //const [idBeneficiarioSafeLink,setIdBeneficiarioSafeLink]=useState<number | null>(null);
  const [isModalOpen,setIsModalOpen]=useState(false);
  const [columnFilters, setColumnFilters] = React.useState([]);
  const [filters, setFilters] = useState({
          busquedaRapida: '',
      }); 

  const user = useSessionStore((s) => s.user);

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

              {/* BOTON PARA DESCARGAR LA CONSTANCIA DE SITUACION FISCAL (SOLO SI TIENE UNA GUARDADA) */}
              {info.row.original.constanciaFiscalB && (
                <button
                  onClick={() => descargarConstancia(info.getValue())}
                  className="hover:text-primary mr-2"
                  title="Descargar constancia de situación fiscal"
                >
                  <Icon icon='solar:file-download-bold' className="text-base me-1" width={24} />
                </button>
              )}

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

              {/* BOTON PARA DESCARGAR LA CONSTANCIA DE SITUACION FISCAL (SOLO SI TIENE UNA GUARDADA) */}
              {info.row.original.constanciaFiscalB && (
                <button
                  onClick={() => descargarConstancia(info.getValue())}
                  className="hover:text-primary mr-2"
                  title="Descargar constancia de situación fiscal"
                >
                  <Icon icon='solar:file-download-bold' className="text-base me-1" width={24} />
                </button>
              )}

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
      //BUSQUEDA RAPIDA EN CLIENTE BASE, BENEFICIARIO, RFC Y CORREO
      return beneficiarios.filter(item => coincideBusqueda(filters.busquedaRapida, [
          item.nomClienteBase,
          item.nomBeneficiario,
          item.rfcB,
          item.correoB,
      ]));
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
        <SectionCard
          title="Beneficiarios"
          description="Administra la información de los beneficiarios."
          icon="solar:buildings-2-outline"
        >
          <FiltrosSac>
            <ColumnaFiltro>
              <BusquedaRapidaSac value={filters.busquedaRapida} onChange={(valor) => setFilters(prev => ({ ...prev, busquedaRapida: valor }))} />
            </ColumnaFiltro>
          </FiltrosSac>
          <TablaSac table={table} columnaAcciones="idBeneficiario" />
          <PaginacionSac table={table} />
        </SectionCard>

      {/* BOTON AGREGAR REGISTRO */}
      <Button className="h-14 w-14 flex justify-center items-center fixed bottom-6 end-6 z-30 rounded-full hover:bg-primaryemphasis" color={"success"} onClick={openAddModal} >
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