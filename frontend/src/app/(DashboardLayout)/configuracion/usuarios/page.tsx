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
import { useUsuarioStore } from "./context";
import {tipoDataUsuario} from './type/type-usuario'
import FormUsuario from "./components/form-usuario";
import { Icon } from "@/lib/iconos";
import { Omit } from "lodash";
import { PERFIL_ADMINISTRADOR, useSessionStore } from "@/app/auth/context";
import { useRolStore } from "../roles/context";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import { useHomeStore } from "../../home/context";
import GlobalAlert from "@/hooks/globalAlert";
import ModalHeader from "@/app/components/modal-header/modal-header";
import { PaginacionSac, TablaSac } from "@/app/components/tabla-sac/tabla-sac";
import SectionCard from "@/app/components/section-card-page/section-card";
import { BusquedaRapidaSac, ColumnaFiltro, FiltrosSac, SelectFiltroSac, coincideBusqueda } from "@/app/components/tabla-sac/filtro-sac";
const columnasUsuarios = createColumnHelper<tipoDataUsuario>();

const statusOptions:{ [key: number]: string } = {
   0: "Inactivo",
   1: "Activo",
};

const statusColorMapping: { [key: number]: string } = {
  0: "error",
  1: "success",
};

function page() {
  const { usuarios, getUsuario, deleteUsuario, reenviarAcceso } = useUsuarioStore(useShallow((s) => ({ usuarios: s.usuarios, getUsuario: s.getUsuario, deleteUsuario: s.deleteUsuario, reenviarAcceso: s.reenviarAcceso })));

  const loading = useHomeStore((s) => s.loading);

  const [editingUsuario,setEditingUsuario]=useState<Omit<tipoDataUsuario,'acciones'> | null>(null);
  const [isDeleteModalOpen,setIsDeleteModalOpen]=useState(false);
  const [usuarioToDelete,setUsuarioToDelete]=useState<number | null>(null);
  const [isModalOpen,setIsModalOpen]=useState(false);
  const [columnFilters, setColumnFilters] = React.useState([]);
  const user = useSessionStore((s) => s.user);
  
  const [filters, setFilters] = useState({
          busquedaRapida: '',
          idPerfilU: '-1',
      });

  //PERFILES PARA EL FILTRO (VIENEN DEL MODULO DE ROLES)
  const { roles, getRoles } = useRolStore(useShallow((s) => ({ roles: s.roles, getRoles: s.getRoles })));

  useEffect(() => {
    getRoles(false);
  }, [getRoles]); 

  /* DEFINIMOS LAS COLUMNAS CON DATOS Y CABECERAS */
  const columns = useMemo(() => [
    columnasUsuarios.accessor("nomUsuario", {
      cell: (info) => (
        <p className="text-darklink dark:text-bodytext text-sm">
          {info.getValue()}
        </p>
      ),
      header: () => <span>Usuario</span>,
    }),
    columnasUsuarios.accessor("correoU", {
      cell: (info) => (
        <p className="text-darklink dark:text-bodytext text-sm">
          {info.getValue()}
        </p>
      ),
      header: () => <span>Correo</span>,
    }),
    columnasUsuarios.accessor("nomPerfil", {
      cell: (info) => (
        <p className="text-darklink dark:text-bodytext text-sm">
          {info.getValue()}
        </p>
      ),
      header: () => <span>Perfil</span>,
    }),
    columnasUsuarios.accessor("idEstatusU", {
      cell: (info:any) => (
        <div className="flex flex-col items-start gap-1">
          <Badge
            color={`light${statusColorMapping[info.getValue()]}`}
            className="capitalize"
          >
            {`${statusOptions[info.getValue()]}`} 
          </Badge>
          {/* SEG-17: AUN NO DEFINE SU CONTRASEÑA CON EL ENLACE DEL CORREO */}
          {Number(info.row.original.passwordPendienteU) === 1 && (
            <Badge color="lightwarning">Sin contraseña</Badge>
          )}
        </div>
      ),
      header: () => <span>Estatus</span>,
    }),
    columnasUsuarios.accessor("idUsuario", {
      cell: (info:any) => {
        //A LOS ADMINISTRADORES SOLO LOS PUEDE EDITAR OTRO ADMINISTRADOR (ANTES TAMBIEN EL PERFIL 4, QUE SE ELIMINO)
        const puedeAdministrar = info.row.original.idPerfilU !== PERFIL_ADMINISTRADOR || user!.idPerfilU === PERFIL_ADMINISTRADOR;

        if (!puedeAdministrar) {
          return 'Sin acciones';
        }

        return (
          <>
            <button
              onClick={()=>{
                //SE PASA LA FILA: LAS COLUMNAS ESTAN MEMORIZADAS Y BUSCAR EN usuarios USABA LA LISTA VACIA DEL PRIMER RENDER
                openEditModal(info.row.original);
              }}
              className="hover:text-primary mr-2"
              title="Editar"
            >
              <Icon icon='ic:baseline-border-color' className="text-base me-1" width={24} />
            </button>

            {/* SEG-17: SOLO A QUIEN NO HA DEFINIDO SU CONTRASEÑA (Y ESTA ACTIVO) */}
            {Number(info.row.original.passwordPendienteU) === 1 && info.row.original.idEstatusU==1 && (
              <button
                onClick={() => reenviarAcceso(info.getValue())}
                className="hover:text-primary mr-2"
                title="Reenviar correo para definir contraseña"
              >
                <Icon icon='solar:letter-opened-linear' className="text-base me-1" width={24} />
              </button>
            )}

            {info.row.original.idEstatusU==1
              ? <button
                  onClick={() =>openDeleteModal(info.getValue())}
                  className="hover:text-error"
                  title="Desactivar"
                >
                  <Icon icon='ic:baseline-thumb-down-alt' className="text-base me-1" width={24} />
                </button>
              : <button
                  onClick={() =>openDeleteModal(info.getValue())}
                  className="hover:text-success"
                  title="Activar"
                >
                  <Icon icon='ic:baseline-thumb-up-alt' className="text-base me-1" width={24} />
                </button>
            }
          </>
        );
      },
      header: () => <span>Acciones</span>,
    }),
  ], [user, reenviarAcceso]);

  //FILTROS PARA BUSCAR DATOS EN TABLA
  const filteredData = useMemo(() => {
      return usuarios.filter(item => {
          //BUSQUEDA RAPIDA EN NOMBRE Y CORREO
          const coincideTexto = coincideBusqueda(filters.busquedaRapida, [item.nomUsuario, item.correoU]);
          const coincidePerfil = filters.idPerfilU === '-1' || Number(item.idPerfilU) === Number(filters.idPerfilU);
          return coincideTexto && coincidePerfil;
      });
  }, [usuarios, filters]); 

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

  /* CERRAMOS LA VENTANA MODAL DE ADD */
  const openAddModal = () => {
    setEditingUsuario(null);
    setIsModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE UPDATE */
  const openEditModal = (usuarioEdit:tipoDataUsuario) => {
    setEditingUsuario(usuarioEdit)
    setIsModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE ADD/UPDATE */
  const closeModal=()=>{
    setIsModalOpen(false);
    setEditingUsuario(null);
  }

  /* ABRIMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const openDeleteModal = (id: number) => {
    setUsuarioToDelete(id);
    setIsDeleteModalOpen(true);
  };

  /* CERRAMOS LA VENTANA MODAL DE CONFIRMAR ELIMINAR REGISTRO */
  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setUsuarioToDelete(null);
  };

  /* CONFIRMAMOS EL ELIMINAR REGISTRO */
  const confirmDelete = async () => {
    if (usuarioToDelete !== null) {
      await deleteUsuario(usuarioToDelete);
      closeDeleteModal();
    }
  };

  useEffect(()=>{
    /* CARGAMOS LA LISTA DE REGISTROS */
    getUsuario();
  },[]);

  if (!user) return null;

  return (
    <>
      {/* CUERPO DE PAGINA */}
      <SectionCard
        title="Usuarios"
        description="Administra la información de los usuarios y sus funcionalidades."
        icon="solar:users-group-rounded-outline"
      >
        <FiltrosSac>
          <ColumnaFiltro>
            <BusquedaRapidaSac value={filters.busquedaRapida} onChange={(valor) => setFilters(prev => ({ ...prev, busquedaRapida: valor }))} />
          </ColumnaFiltro>
          <ColumnaFiltro>
            <SelectFiltroSac
              id="idPerfilU"
              icon="solar:user-id-linear"
              value={filters.idPerfilU}
              onChange={(valor) => setFilters(prev => ({ ...prev, idPerfilU: valor }))}
              opciones={[
                { valor: '-1', texto: 'PERFIL: TODOS' },
                ...roles.map((rol) => ({ valor: String(rol.idPerfil), texto: `PERFIL: ${rol.nomPerfil}` })),
              ]}
            />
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
          icon="solar:users-group-rounded-outline"
          title={editingUsuario ? 'Editar un usuario' : 'Agregar un usuario'}
          description="Administra la información de los usuarios y sus funcionalidades." 
        />
        <Modal.Body>
          <FormUsuario key={editingUsuario?.idUsuario ?? 'nuevo'} usuarioToEdit={editingUsuario} onClose={closeModal} />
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
                ¿Estás seguro que deseas activar/desactivar el registro?
            </h3>
            <div className="flex justify-center gap-4">
                <Button color="failure" onClick={confirmDelete}>
                Si, activar/desactivar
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