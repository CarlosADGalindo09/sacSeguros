"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useEffect, useMemo, useState } from "react";
import {
  createColumnHelper,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Badge, Button, Modal } from "flowbite-react";
import { IconInfoCircle, IconPlus } from "@tabler/icons-react";
import { Icon } from "@/lib/iconos";
import SectionCard from "@/app/components/section-card-page/section-card";
import { ColumnaFiltro, FiltroSac, FiltrosSac } from "@/app/components/tabla-sac/filtro-sac";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import ModalHeader from "@/app/components/modal-header/modal-header";
import GlobalAlert from "@/hooks/globalAlert";
import { PaginacionSac, TablaSac } from "@/app/components/tabla-sac/tabla-sac";
import { PERFIL_ADMINISTRADOR } from "@/app/auth/context";
import { useHomeStore } from "../../home/context";
import { useRolStore } from "./context";
import { tipoDataRol } from "./type/type-rol";
import FormRol from "./components/form-rol";

const columnasRoles = createColumnHelper<tipoDataRol>();

function RolesPage() {
  const { roles, modulos, getRoles, getModulos, deleteRol } = useRolStore(useShallow((s) => ({ roles: s.roles, modulos: s.modulos, getRoles: s.getRoles, getModulos: s.getModulos, deleteRol: s.deleteRol })));
  const loading = useHomeStore((s) => s.loading);

  const [rolEditando, setRolEditando] = useState<tipoDataRol | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rolAEliminar, setRolAEliminar] = useState<tipoDataRol | null>(null);
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    getRoles();
    getModulos();
  }, [getRoles, getModulos]);

  const openAddModal = () => {
    setRolEditando(null);
    setIsModalOpen(true);
  };

  const openEditModal = (rol: tipoDataRol) => {
    setRolEditando(rol);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setRolEditando(null);
  };

  const confirmDelete = async () => {
    if (!rolAEliminar) return;
    await deleteRol(rolAEliminar.idPerfil);
    setRolAEliminar(null);
  };

  const columns = useMemo(() => [
    columnasRoles.accessor("nomPerfil", {
      cell: (info) => <p className="text-darklink dark:text-bodytext text-sm font-semibold">{info.getValue()}</p>,
      header: () => <span>Rol</span>,
    }),
    columnasRoles.accessor("descripcionPerfil", {
      cell: (info) => <p className="text-darklink dark:text-bodytext text-sm">{info.getValue() || "—"}</p>,
      header: () => <span>Descripción</span>,
    }),
    columnasRoles.accessor("permisosPerfil", {
      cell: (info) => {
        const total = info.row.original.idPerfil === PERFIL_ADMINISTRADOR ? modulos.length : info.getValue()?.length ?? 0;
        return <p className="text-center text-sm">{total} de {modulos.length}</p>;
      },
      header: () => <span>Módulos</span>,
      enableSorting: false,
    }),
    columnasRoles.accessor("esSistemaPerfil", {
      cell: (info) => (
        <div className="flex justify-center">
          <Badge color={info.getValue() ? "lightprimary" : "lightsuccess"}>
            {info.getValue() ? "Sistema" : "Personalizado"}
          </Badge>
        </div>
      ),
      header: () => <span>Tipo</span>,
    }),
    columnasRoles.accessor("idPerfil", {
      cell: (info) => (
        <div className="flex justify-center">
          <button onClick={() => openEditModal(info.row.original)} className="hover:text-primary mr-2" title="Editar">
            <Icon icon="ic:baseline-border-color" className="text-base me-1" width={24} />
          </button>
          {!info.row.original.esSistemaPerfil && (
            <button onClick={() => setRolAEliminar(info.row.original)} className="hover:text-error" title="Eliminar">
              <Icon icon="ic:baseline-delete-forever" className="text-base me-1" width={24} />
            </button>
          )}
        </div>
      ),
      header: () => <span>Acciones</span>,
      enableSorting: false,
    }),
  ], [modulos.length]);

  const filteredData = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    if (!texto) return roles;
    return roles.filter((rol) =>
      rol.nomPerfil.toLowerCase().includes(texto) || (rol.descripcionPerfil ?? "").toLowerCase().includes(texto)
    );
  }, [roles, busqueda]);

  const table = useReactTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <>
      <SectionCard
        title="Roles"
        description="Define los módulos del sistema a los que tiene acceso cada rol."
        icon="solar:shield-user-outline"
      >
        <FiltrosSac>
          <ColumnaFiltro>
            <FiltroSac id="busquedaRol" placeholder="Buscar por nombre o descripción" value={busqueda} onChange={setBusqueda} />
          </ColumnaFiltro>
        </FiltrosSac>

        <TablaSac table={table} columnaAcciones="idPerfil" />
        <PaginacionSac table={table} onRefresh={() => getRoles()} />
      </SectionCard>

      {/* BOTON AGREGAR REGISTRO */}
      <Button className="h-14 w-14 flex justify-center items-center fixed bottom-6 end-6 z-30 rounded-full hover:bg-primaryemphasis" color={"success"} onClick={openAddModal} title="Agregar rol">
        <IconPlus />
      </Button>

      {/* MODAL PARA AGREGAR O EDITAR */}
      <Modal show={isModalOpen} onClose={closeModal} size="4xl">
        <ModalHeader
          icon="solar:shield-user-outline"
          title={rolEditando ? "Editar un rol" : "Agregar un rol"}
          description="Define los módulos del sistema a los que tiene acceso cada rol."
        />
        <Modal.Body>
          {/* key: REINICIA EL FORMULARIO AL CAMBIAR DE ROL */}
          <FormRol key={rolEditando?.idPerfil ?? "nuevo"} rolToEdit={rolEditando} onClose={closeModal} />
        </Modal.Body>
      </Modal>

      {/* MODAL PARA CONFIRMACION DE ELIMINAR REGISTRO */}
      <Modal show={!!rolAEliminar} size="md" onClose={() => setRolAEliminar(null)} popup className="rounded-t-md">
        <Modal.Header />
        <Modal.Body>
          <div className="text-center">
            <IconInfoCircle className="mx-auto mb-4 h-14 w-14 text-gray-400 dark:text-gray-200" />
            <h3 className="mb-5 text-lg font-normal text-gray-500 dark:text-gray-400">
              ¿Estás seguro que deseas eliminar el rol {rolAEliminar?.nomPerfil}?
            </h3>
            <div className="flex justify-center gap-4">
              <Button color="failure" onClick={confirmDelete} disabled={loading}>
                Si, eliminar
              </Button>
              <Button color="gray" onClick={() => setRolAEliminar(null)}>
                No, cancelar
              </Button>
            </div>
          </div>
        </Modal.Body>
      </Modal>

      <GlobalAlert />
      <LoadingModal loading={loading} />
    </>
  );
}

export default RolesPage;
