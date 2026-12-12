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
import { useAseguradoStore } from "./context";
import { tipoDataAsegurado } from './type/type-asegurado'
import FormAsegurado from "./components/form-asegurado";
import { Icon } from "@/lib/iconos";
import { Omit } from "lodash";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import { useHomeStore } from "../../home/context";
import GlobalAlert from "@/hooks/globalAlert";
import ModalHeader from "@/app/components/modal-header/modal-header";
import { PaginacionSac, TablaSac } from "@/app/components/tabla-sac/tabla-sac";
import SectionCard from "@/app/components/section-card-page/section-card";
import { ColumnaFiltro, FiltroSac, FiltrosSac } from "@/app/components/tabla-sac/filtro-sac";
const columnasAsegurados = createColumnHelper<tipoDataAsegurado>();

const defaultOptions: { [key: number]: string } = {
  0: "NO",
  1: "SI"
};

const statusColorMapping: { [key: number]: string } = {
  1: "success",
  2: "primary",
  3: "warning",
  4: "error",
};

function page() {
  const { asegurados, getAsegurado, deleteAsegurado } = useAseguradoStore(useShallow((s) => ({ asegurados: s.asegurados, getAsegurado: s.getAsegurado, deleteAsegurado: s.deleteAsegurado })));

  const loading = useHomeStore((s) => s.loading);

  const [editingAsegurado, setEditingAsegurado] = useState<Omit<tipoDataAsegurado, 'acciones'> | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [aseguradoToDelete, setAseguradoToDelete] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [columnFilters, setColumnFilters] = React.useState([]);
  const [filters, setFilters] = useState<{ [key: string]: string }>({
    nomAsegurado: '',
  });

  /* DEFINIMOS LAS COLUMNAS CON DATOS Y CABECERAS */
  const columns = [
    columnasAsegurados.accessor("nomAsegurado", {
      cell: (info) => (
        <p className="text-darklink dark:text-bodytext text-sm">
          {info.getValue()}
        </p>
      ),
      header: () => <span>Asegurado</span>,
    }),
    columnasAsegurados.accessor("isDefaultA", {
      cell: (info) => (
        <Badge
          color={`light${statusColorMapping[Number(info.getValue())]}`}
          className="capitalize"
        >
          {`${defaultOptions[Number(info.getValue())]}`}
        </Badge>
      ),
      header: () => <span>Default</span>,
    }),
    columnasAsegurados.accessor("idAsegurado", {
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
    return asegurados.filter(item => {
      return Object.keys(filters).every(key => {
        const filterValue = filters[key].toLowerCase();
        return (item[key as keyof tipoDataAsegurado]?.toLowerCase().includes(filterValue)) || false;
      });
    });
  }, [asegurados, filters]);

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
    setEditingAsegurado(null);
    setIsModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE UPDATE */
  const openEditModal = (id: any) => {
    const aseguradoEdit: any = asegurados.find((asegurado) => (asegurado.idAsegurado === id));
    setEditingAsegurado(aseguradoEdit)
    setIsModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE ADD/UPDATE */
  const closeModal = () => {
    setIsModalOpen(false);
    setEditingAsegurado(null);
  }

  /* ABRIMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const openDeleteModal = (id: number) => {
    setAseguradoToDelete(id);
    setIsDeleteModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setAseguradoToDelete(null);
  };

  /* CONFIRMAMOS EL ELIMINAR REGISTRO */
  const confirmDelete = async () => {
    if (aseguradoToDelete !== null) {
      await deleteAsegurado(aseguradoToDelete);
      closeDeleteModal();
    }
  };

  useEffect(() => {
    /* CARGAMOS LA LISTA DE REGISTROS */
    getAsegurado();

  }, []);

  return (
    <>
      {/* CUERPO DE PAGINA */}
      <SectionCard
        title="Asegurados"
        description="Administra la información del asegurado."
        icon="solar:buildings-2-outline"
      >
        <FiltrosSac>
          <ColumnaFiltro>
            <FiltroSac id="nomAsegurado" placeholder="Buscar por el nombre" value={filters.nomAsegurado} onChange={(valor) => setFilters(prev => ({ ...prev, nomAsegurado: valor }))} />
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
          icon="solar:buildings-2-outline"
          title={editingAsegurado ? 'Editar un asegurado' : 'Agregar un asegurado'}
          description="Administra la información del asegurado." 
        />
        <Modal.Body>
          <FormAsegurado aseguradoToEdit={editingAsegurado} onClose={closeModal} />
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