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
import { useLineaTransporteStore } from "./context";
import { tipoDataLineaTransporte } from './type/type-linea-transporte'
import FormLineaTransporte from "./components/form-linea-transporte";
import { Icon } from "@/lib/iconos";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import GlobalAlert from "@/hooks/globalAlert";
import { useHomeStore } from "../../home/context";
import ModalHeader from "@/app/components/modal-header/modal-header";
import { PaginacionSac, TablaSac } from "@/app/components/tabla-sac/tabla-sac";
import SectionCard from "@/app/components/section-card-page/section-card";
import { ColumnaFiltro, FiltroSac, FiltrosSac } from "@/app/components/tabla-sac/filtro-sac";
const columnasLineasTransporte = createColumnHelper<tipoDataLineaTransporte>();

const statusOptions: { [key: number]: string } = {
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
  const { lineasTransporte, getLineaTransporte, deleteLineaTransporte } = useLineaTransporteStore(useShallow((s) => ({ lineasTransporte: s.lineasTransporte, getLineaTransporte: s.getLineaTransporte, deleteLineaTransporte: s.deleteLineaTransporte })));

  const loading = useHomeStore((s) => s.loading);const [editingLineaTransporte, setEditingLineaTransporte] = useState<tipoDataLineaTransporte | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [lineaTransporteToDelete, setLineaTransporteToDelete] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [columnFilters, setColumnFilters] = React.useState([]);
  const [filters, setFilters] = useState<{ [key: string]: string }>({
    nomLineaTransporte: '',
  });

  /* DEFINIMOS LAS COLUMNAS CON DATOS Y CABECERAS */
  const columns = [
    columnasLineasTransporte.accessor("nomLineaTransporte", {
      cell: (info) => (
        <p className="text-darklink dark:text-bodytext text-sm">
          {info.getValue()}
        </p>
      ),
      header: () => <span>Linea transporte</span>,
    }),
    columnasLineasTransporte.accessor("idEstatusLT", {
      cell: (info: any) => (
        <Badge
          color={`light${statusColorMapping[info.getValue()]}`}
          className="capitalize"
        >
          {`${statusOptions[info.getValue()]}`}
        </Badge>
      ),
      header: () => <span>Estatus</span>,
    }),
    columnasLineasTransporte.accessor("idLineaTransporte", {
      cell: (info: any) => (
        <>
          <button
            onClick={() => {
              openEditModal(info.getValue());
            }}
            className="hover:text-primary mr-2"
            title="Editar"
          >
            <Icon icon='ic:baseline-border-color' className="text-base me-1" width={24} />
          </button>
          <button
            onClick={() => openDeleteModal(info.getValue())}
            className="hover:text-error"
            title="Eliminar"
          >
            <Icon icon='ic:baseline-delete-forever' className="text-base me-1" width={24} />
          </button>
        </>
      ),
      header: () => <span>Acciones</span>,
    }),
  ];

  //FILTROS PARA BUSCAR DATOS EN TABLA
  const filteredData = useMemo(() => {
    return lineasTransporte.filter(item => {
      return Object.keys(filters).every(key => {
        const filterValue = filters[key].toLowerCase();
        return (item[key as keyof tipoDataLineaTransporte]?.toLowerCase().includes(filterValue)) || false;
      });
    });
  }, [lineasTransporte, filters]);

  /* DEFINIMOS DATOS DE LA TABLA */
  const table = useReactTable({
    data: filteredData,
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

  /* CERRAMOS LA VENTANA MODAL DE ADD */
  const openAddModal = () => {
    setEditingLineaTransporte(null);
    setIsModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE UPDATE */
  const openEditModal = (id: any) => {
    const lineaTransporteEdit: any = lineasTransporte.find((lineaTransporte) => (lineaTransporte.idLineaTransporte === id));
    setEditingLineaTransporte(lineaTransporteEdit)
    setIsModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE ADD/UPDATE */
  const closeModal = () => {
    setIsModalOpen(false);
    setEditingLineaTransporte(null);
  }

  /* ABRIMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const openDeleteModal = (id: number) => {
    setLineaTransporteToDelete(id);
    setIsDeleteModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setLineaTransporteToDelete(null);
  };

  /* CONFIRMAMOS EL ELIMINAR REGISTRO */
  const confirmDelete = async () => {
    if (lineaTransporteToDelete !== null) {
      await deleteLineaTransporte(lineaTransporteToDelete);
      closeDeleteModal();
    }
  };

  useEffect(() => {
    /* CARGAMOS LA LISTA DE REGISTROS */
    getLineaTransporte();
  }, []);

  return (
    <>
      {/* CUERPO DE PAGINA */}
      <SectionCard
        title="Linea de transporte"
        description="Administra la información de las lineas de transporte."
        icon="solar:map-arrow-right-outline"
      >
        <FiltrosSac>
          <ColumnaFiltro>
            <FiltroSac id="nomLineaTransporte" placeholder="Buscar por el nombre" value={filters.nomLineaTransporte} onChange={(valor) => setFilters(prev => ({ ...prev, nomLineaTransporte: valor }))} />
          </ColumnaFiltro>
        </FiltrosSac>
        <TablaSac table={table} />
        <PaginacionSac table={table} />
      </SectionCard>

      {/* BOTON AGREGAR REGISTRO */}
      <Button className="h-14 w-14 flex justify-center items-center fixed bottom-6 end-6 z-30 rounded-full hover:bg-primaryemphasis" color={"success"} onClick={openAddModal} >
        <IconPlus />
      </Button>

      {/* MODAL PARA AGREGAR O EDITAR */}
      <Modal show={isModalOpen} onClose={closeModal} >
        <ModalHeader 
          icon="solar:map-arrow-right-outline"
          title={editingLineaTransporte ? 'Editar una linea de trasporte' : 'Agregar una linea de trasporte'}
          description="Administra la información de las lineas de transporte." 
        />
        <Modal.Body>
          <FormLineaTransporte lineaTransporteToEdit={editingLineaTransporte} onClose={closeModal} />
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
            <div className="flex justify-center gap-4">
              <Button color="failure" onClick={confirmDelete}>
                Si, eliminar
              </Button>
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