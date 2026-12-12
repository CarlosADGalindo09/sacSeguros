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
import { Button, Modal } from "flowbite-react";
import {
  IconInfoCircle,
} from "@tabler/icons-react";
import { useClienteStore } from "../context";
import { tipoDataComisionistaCliente } from "../type/type-cliente"; 
import FormComisionistaCliente from "../components/form-comisionista-cliente-c";
import { Icon } from "@/lib/iconos";
import { usePathname } from "next/navigation";
import ModalHeader from "@/app/components/modal-header/modal-header";
import { PaginacionSac, TablaSac } from "@/app/components/tabla-sac/tabla-sac";
import { useSessionStore } from "@/app/auth/context";
const columnasComisionistaClientes = createColumnHelper<tipoDataComisionistaCliente>();


function page() {
  const pathName = usePathname();
  const idString = pathName.split("/").pop();
  const idNum=Number(idString);
  const user = useSessionStore((s) => s.user);
  //SOLO EL PERSONAL DE SAC AGREGA O QUITA COMISIONISTAS: EL PERFIL 3 SOLO LOS CONSULTA
  const soloConsulta = user?.idPerfilU === 3;

  const { comisionistasClientes, getComisionistaC, deleteComisionistaC } = useClienteStore(useShallow((s) => ({ comisionistasClientes: s.comisionistasClientes, getComisionistaC: s.getComisionistaC, deleteComisionistaC: s.deleteComisionistaC })));
  
  const [isDeleteModalOpen,setIsDeleteModalOpen]=useState(false);
  const [comisionistaToDelete,setComisionistaToDelete]=useState<number | null>(null);
  const [isModalOpenComisionista,setIsModalOpenComisionista]=useState(false);
  const [columnFilters, setColumnFilters] = React.useState([]);
  const [filters, setFilters] = useState<{ [key: string]: string }>({
          nomComisionista: '',
      }); 

  /* DEFINIMOS LAS COLUMNAS CON DATOS Y CABECERAS */
  const columns = [
    columnasComisionistaClientes.accessor("nomComisionista", {
      cell: (info) => (
        <p className="text-darklink dark:text-bodytext text-sm">
          {info.getValue()}
        </p>
      ),
      header: () => <span>Comisionista</span>,
    }),
    columnasComisionistaClientes.accessor("idComisionistaCliente", {
      cell: (info:any) => (
        <>
          {!soloConsulta && (
          <button
            onClick={() =>openDeleteModalComisionista(info.getValue())}
            className="hover:text-error"
            title="Eliminar"
          >
            <Icon icon='ic:baseline-delete-forever' className="text-base me-1" width={24} />
          </button>
          )}
        </>
      ),
      header: () => <span>Acciones</span>,
    }),
  ]; 

  //FILTROS PARA BUSCAR DATOS EN TABLA
  const filteredData = useMemo(() => {
      return comisionistasClientes.filter(item => {
          return Object.keys(filters).every(key => {
              const filterValue = filters[key].toLowerCase();
              return (item[key as keyof tipoDataComisionistaCliente]?.toLowerCase().includes(filterValue)) || false;
          });
      });
  }, [comisionistasClientes, filters]); 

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

  /* ABRIMOS LA VENTANA MODAL DE ADD */
  const openAddModal = () => {
    setIsModalOpenComisionista(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE ADD/UPDATE CLIENTE */
  const closeModalComisionista=()=>{
    setIsModalOpenComisionista(false);
  }

  /* ABRIMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const openDeleteModalComisionista = (id: number) => {
    setComisionistaToDelete(id);
    setIsDeleteModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setComisionistaToDelete(null);
  };

  /* CONFIRMAMOS EL ELIMINAR REGISTRO */
  const confirmDelete = async () => {
    if (comisionistaToDelete !== null) {
      await deleteComisionistaC(comisionistaToDelete,idNum);
      closeDeleteModal();
    }
  };

  useEffect(()=>{
    /* CARGAMOS LA LISTA DE REGISTROS */
    getComisionistaC(idNum);
  },[]);

  return (
    <>
      {/* CUERPO DE PAGINA */}
        <div className="border rounded-md border-ld overflow-hidden">
            <div className="p-4">
                {/* Filtering Inputs */}
                <div className="flex sm:flex-row flex-col gap-6   mb-4">
                    <div className="w-full">
                        <input
                            id="nomComisionista"
                            type="text"
                            name="nomComisionista"
                            placeholder="Buscar por el comisionista"
                            value={filters.nomComisionista}
                            onChange={(e) => setFilters(prev => ({ ...prev, nomComisionista: e.target.value }))}
                            className="form-control-input"

                        />
                    </div>
                </div>
            </div>
          <TablaSac table={table} />
          <PaginacionSac table={table} />
        </div>
  

      {/* BOTON AGREGAR REGISTRO */}
      {!soloConsulta && (
      <Button className="h-14 w-14 flex justify-center items-center fixed bottom-6 end-6 z-30 rounded-full hover:bg-primaryemphasis" color={"success"} onClick={openAddModal} >
        <Icon icon="ic:sharp-person" height={20} />
      </Button>
      )}

      {/* MODAL PARA AGREGAR O EDITAR CLIENTE */}
      <Modal show={isModalOpenComisionista} onClose={closeModalComisionista} >
        <ModalHeader 
          icon="solar:users-group-rounded-outline"
          title='Agregar un comisionista'
          description="Administra la información de los comisionistas." 
        />
        <Modal.Body>
          <FormComisionistaCliente onClose={closeModalComisionista} />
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
    </>
  );
}

export default page;