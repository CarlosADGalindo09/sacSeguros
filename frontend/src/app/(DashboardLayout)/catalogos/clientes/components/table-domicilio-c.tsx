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
} from "@tabler/icons-react";
import { useClienteStore } from "../context";
import { tipoDataDomicilioCliente } from "@/app/(DashboardLayout)/types/domicilio-cliente/type-domicilio-cliente"; 
import FormDomiiclioCliente from "../components/form-domicilio-cliente-c";
import { Icon } from "@/lib/iconos";
import { Omit } from "lodash";
import { usePathname } from "next/navigation";
import ModalHeader from "@/app/components/modal-header/modal-header";
import { PaginacionSac, TablaSac } from "@/app/components/tabla-sac/tabla-sac";
const columnasDomiciliosClientes = createColumnHelper<tipoDataDomicilioCliente>();

const defaultOptions:{ [key: number]: string } = {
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
  const pathName = usePathname();
  const idString = pathName.split("/").pop();
  const idNum=Number(idString);

  const { domiciliosClientes, getDomicilioClienteC, deleteDomicilioClienteC } = useClienteStore(useShallow((s) => ({ domiciliosClientes: s.domiciliosClientes, getDomicilioClienteC: s.getDomicilioClienteC, deleteDomicilioClienteC: s.deleteDomicilioClienteC })));

  const [editingDomicilioCliente,setEditingDomicilioCliente]=useState<Omit<tipoDataDomicilioCliente,'acciones'> | null>(null);
  const [isDeleteModalOpen,setIsDeleteModalOpen]=useState(false);
  const [domicilioClienteToDelete,setDomicilioClienteToDelete]=useState<number | null>(null);
  const [isModalOpenDomicilioCliente,setIsModalOpenDomicilioCliente]=useState(false);
  const [columnFilters, setColumnFilters] = React.useState([]);
  const [filters, setFilters] = useState<{ [key: string]: string }>({
          nomPais: '',
          nomEstado: '',
          municipioDC: ''
      }); 

  /* DEFINIMOS LAS COLUMNAS CON DATOS Y CABECERAS */
  const columns = [
    columnasDomiciliosClientes.accessor("nomPais", {
      cell: (info) => (
        <p className="text-darklink dark:text-bodytext text-sm">
          {info.getValue()}
        </p>
      ),
      header: () => <span>Pais</span>,
    }),
    columnasDomiciliosClientes.accessor("nomEstado", {
      cell: (info) => (
        <p className="text-darklink dark:text-bodytext text-sm">
          {info.getValue()}
        </p>
      ),
      header: () => <span>Estado</span>,
    }),
    columnasDomiciliosClientes.accessor("municipioDC", {
      cell: (info) => (
        <p className="text-darklink dark:text-bodytext text-sm">
          {info.getValue()}
        </p>
      ),
      header: () => <span>Municipio</span>,
    }),
    columnasDomiciliosClientes.accessor("isDefaultDC", {
      cell: (info:any) => (
        <Badge
          color={`light${statusColorMapping[info.getValue()]}`}
          className="capitalize"
        >
          {`${defaultOptions[info.getValue()]}`} 
        </Badge>
      ),
      header: () => <span>Default</span>,
    }),
    columnasDomiciliosClientes.accessor("idDomicilioCliente", {
      cell: (info:any) => (
        <>
          <button
            onClick={()=>{
              openEditModalDomicilioCliente(info.getValue());
            }}
            className="hover:text-primary mr-2"
            title="Editar"
          >
            <Icon icon='ic:baseline-border-color' className="text-base me-1" width={24} />
          </button>

          <button
            onClick={() =>openDeleteModalDomicilioCliente(info.getValue())}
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
      return domiciliosClientes.filter(item => {
          return Object.keys(filters).every(key => {
              const filterValue = filters[key].toLowerCase();
              return (item[key as keyof tipoDataDomicilioCliente]?.toLowerCase().includes(filterValue)) || false;
          });
      });
  }, [domiciliosClientes, filters]); 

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
    setEditingDomicilioCliente(null);
    setIsModalOpenDomicilioCliente(true);
  };

  /* ABRIMOS LA VENTANA MODAL DE UPDATE */
  const openEditModalDomicilioCliente = (id:any) => {
    const domicilioClienteEdit:any=domiciliosClientes.find((domicilioCliente)=>(domicilioCliente.idDomicilioCliente===id));
    setEditingDomicilioCliente(domicilioClienteEdit)
    setIsModalOpenDomicilioCliente(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE ADD/UPDATE CLIENTE */
  const closeModalDomicilioCliente=()=>{
    setIsModalOpenDomicilioCliente(false);
    setEditingDomicilioCliente(null);
  }

  /* ABRIMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const openDeleteModalDomicilioCliente = (id: number) => {
    setDomicilioClienteToDelete(id);
    setIsDeleteModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setDomicilioClienteToDelete(null);
  };

  /* CONFIRMAMOS EL ELIMINAR REGISTRO */
  const confirmDelete = async () => {
    if (domicilioClienteToDelete !== null) {
      await deleteDomicilioClienteC(domicilioClienteToDelete,idNum);
      closeDeleteModal();
    }
  };

  useEffect(()=>{
    /* CARGAMOS LA LISTA DE REGISTROS */
    getDomicilioClienteC(idNum);
    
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
                            id="nomPais"
                            type="text"
                            name="nomPais"
                            placeholder="Buscar por el pais"
                            value={filters.nomPais}
                            onChange={(e) => setFilters(prev => ({ ...prev, nomPais: e.target.value }))}
                            className="form-control-input"

                        />
                    </div>
                    <div className="w-full">
                        <input
                            id="nomEstado"
                            type="text"
                            name="nomEstado"
                            placeholder="Buscar por el estado"
                            value={filters.nomEstado}
                            onChange={(e) => setFilters(prev => ({ ...prev, nomEstado: e.target.value }))}
                            className="form-control-input"

                        />
                    </div>
                    <div className="w-full">
                        <input
                            id="municipioDC"
                            type="text"
                            name="municipioDC"
                            placeholder="Buscar por el municipio"
                            value={filters.municipioDC}
                            onChange={(e) => setFilters(prev => ({ ...prev, municipioDC: e.target.value }))}
                            className="form-control-input"

                        />
                    </div>
                </div>
            </div>
          <TablaSac table={table} />
          <PaginacionSac table={table} />
        </div>
  

      {/* BOTON AGREGAR REGISTRO */}
      <Button className="h-14 w-14 flex justify-center items-center fixed bottom-6 end-6 z-30 rounded-full hover:bg-primaryemphasis" color={"success"} onClick={openAddModal} >
        <Icon icon="ic:baseline-place" height={20} />
      </Button>

      {/* MODAL PARA AGREGAR O EDITAR CLIENTE */}
      <Modal show={isModalOpenDomicilioCliente} size="6xl" onClose={closeModalDomicilioCliente} >
        <ModalHeader 
          icon="solar:users-group-rounded-outline"
          title={editingDomicilioCliente ? 'Editar un domicilio ' : 'Agregar un domicilio '}
          description="Administra la información de los domicilios del cliente." 
        />
        <Modal.Body>
          <FormDomiiclioCliente domicilioClienteToEdit={editingDomicilioCliente} onClose={closeModalDomicilioCliente} />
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