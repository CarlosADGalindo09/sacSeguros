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
import { Badge, Modal } from "flowbite-react";
import { Icon } from "@/lib/iconos";
import { useBitacoraStore } from "./context";
import {tipoDataBitacora} from './type/type-bitacora'
import { formatToDate } from "@/app/api/globalFetcher";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import GlobalAlert from "@/hooks/globalAlert";
import ModalHeader from "@/app/components/modal-header/modal-header";
import { useHomeStore } from "../../home/context";
import { PaginacionSac, TablaSac } from "@/app/components/tabla-sac/tabla-sac";
import SectionCard from "@/app/components/section-card-page/section-card";
import { BusquedaRapidaSac, ColumnaFiltro, FiltrosSac, SelectFiltroSac, coincideBusqueda } from "@/app/components/tabla-sac/filtro-sac";
import { RangoFechasSac } from "@/app/components/tabla-sac/rango-fechas-sac";
import DetalleBitacora from "./components/detalle-bitacora";
const columnasBitacoras = createColumnHelper<tipoDataBitacora>();

const DIAS_POR_DEFECTO = 30;

//FECHA LOCAL EN AAAA-MM-DD (toISOString LA PASARIA A UTC Y PODRIA CAMBIAR EL DIA)
const aTextoFecha = (fecha: Date) =>
  `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;

const rangoInicial = () => {
  const hasta = new Date();
  const desde = new Date();
  desde.setDate(desde.getDate() - DIAS_POR_DEFECTO);
  return { desde, hasta };
};

function page() {
  const { bitacoras, getBitacora } = useBitacoraStore(useShallow((s) => ({ bitacoras: s.bitacoras, getBitacora: s.getBitacora })));

  const loading = useHomeStore((s) => s.loading);

  const [registroDetalle, setRegistroDetalle] = useState<tipoDataBitacora | null>(null);
  const [filters, setFilters] = useState(() => {
    const { desde, hasta } = rangoInicial();
    return {
      busquedaRapida: '',
      accion: '-1',
      resultado: '-1',
      fechaDesde: desde as Date | null,
      fechaHasta: hasta as Date | null,
    };
  });

  //EL RANGO SE CONSULTA EN EL BACKEND (LA BITACORA CRECE MUCHO); SOLO CON EL RANGO COMPLETO O SIN RANGO
  const rangoCompleto = (!filters.fechaDesde && !filters.fechaHasta) || (!!filters.fechaDesde && !!filters.fechaHasta);

  const consultar = () => {
    getBitacora(
      filters.fechaDesde ? aTextoFecha(filters.fechaDesde) : undefined,
      filters.fechaHasta ? aTextoFecha(filters.fechaHasta) : undefined,
    );
  };

  useEffect(()=>{
    if (rangoCompleto) consultar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[filters.fechaDesde, filters.fechaHasta]);

  /* DEFINIMOS LAS COLUMNAS CON DATOS Y CABECERAS */
  const columns = useMemo(() => [
    columnasBitacoras.accessor("idBitacora", {
      cell: (info) => (
        <div className="min-w-[95px] text-[12px]">
          <p className="font-medium">{formatToDate(info.row.original.fechaB)}</p>
          <p className="text-gray-500">{info.row.original.horaB}</p>
        </div>
      ),
      header: () => <div className="min-w-[95px] text-[13px]">Fecha / hora</div>,
    }),
    columnasBitacoras.accessor("nomUsuario", {
      cell: (info) => (
        <div className="min-w-[150px] text-[12px]">
          <p className="font-semibold">{info.getValue() || "No identificado"}</p>
          <p className="text-gray-500">{info.row.original.correoU}</p>
        </div>
      ),
      header: () => <div className="min-w-[150px] text-[13px]">Usuario</div>,
    }),
    columnasBitacoras.accessor("nomConceptoBitacora", {
      cell: (info) => (
        <div className="min-w-[160px] text-[12px]">
          <Badge color={info.row.original.resultadoB === "ERROR" ? "lighterror" : "lightprimary"} className="w-fit">
            {info.getValue()}
          </Badge>
          <p className="mt-1 text-gray-500">{info.row.original.nomTablaB}</p>
        </div>
      ),
      header: () => <div className="min-w-[160px] text-[13px]">Acción / módulo</div>,
    }),
    columnasBitacoras.accessor("descripcionB", {
      cell: (info) => <p className="min-w-[260px] max-w-[420px] text-[12px]">{info.getValue() || "—"}</p>,
      header: () => <div className="min-w-[260px] text-[13px]">Descripción</div>,
    }),
    columnasBitacoras.accessor("ipB", {
      cell: (info) => (
        <div className="min-w-[140px] text-[12px]">
          <p>{info.getValue() || "—"}</p>
          <p className="text-gray-500">{info.row.original.navegadorB}</p>
        </div>
      ),
      header: () => <div className="min-w-[140px] text-[13px]">IP / navegador</div>,
    }),
    columnasBitacoras.display({
      id: "acciones",
      cell: (info) => (
        <div className="flex w-[80px] justify-center">
          <button onClick={() => setRegistroDetalle(info.row.original)} className="hover:text-primary" title="Ver detalle">
            <Icon icon="solar:eye-bold" className="text-base" width={24} />
          </button>
        </div>
      ),
      header: () => <div className="w-[80px] text-center text-[13px]">Acciones</div>,
    }),
  ], []);

  //ACCIONES QUE APARECEN EN EL RANGO CONSULTADO (INCLUYE LAS NUEVAS: INICIO DE SESION, DESCARGAS...)
  const opcionesAccion = useMemo(() => {
    const acciones = [...new Set(bitacoras.map((item) => item.nomConceptoBitacora).filter(Boolean) as string[])].sort();
    return [{ valor: '-1', texto: 'Todas las acciones' }, ...acciones.map((accion) => ({ valor: accion, texto: accion }))];
  }, [bitacoras]);

  //FILTROS PARA BUSCAR DATOS EN TABLA
  const filteredData = useMemo(() => {
      return bitacoras.filter(item =>
          //BUSQUEDA RAPIDA EN USUARIO, CORREO, TABLA, DESCRIPCION E IP
          coincideBusqueda(filters.busquedaRapida, [item.nomUsuario, item.correoU, item.nomTablaB, item.descripcionB, item.ipB]) &&
          (filters.accion === '-1' || item.nomConceptoBitacora === filters.accion) &&
          (filters.resultado === '-1' || (item.resultadoB ?? 'EXITO') === filters.resultado)
      );
  }, [bitacoras, filters]);

  /* DEFINIMOS DATOS DE LA TABLA */
  const table = useReactTable({
    data:filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <>
      <SectionCard
        title="Bitacora"
        description="Consulta el historial de acciones realizadas por los usuarios, desde que inician sesión."
        icon="solar:document-text-linear"
      >
        <FiltrosSac>
          <ColumnaFiltro>
            <BusquedaRapidaSac
              value={filters.busquedaRapida}
              onChange={(valor) => setFilters(prev => ({ ...prev, busquedaRapida: valor }))}
              placeholder="Buscar por usuario, módulo, descripción o IP"
            />
          </ColumnaFiltro>
          <ColumnaFiltro>
            <RangoFechasSac
              desde={filters.fechaDesde}
              hasta={filters.fechaHasta}
              onChange={(desde, hasta) => setFilters(prev => ({ ...prev, fechaDesde: desde, fechaHasta: hasta }))}
            />
          </ColumnaFiltro>
          <ColumnaFiltro>
            <SelectFiltroSac
              id="accion"
              value={filters.accion}
              onChange={(valor) => setFilters(prev => ({ ...prev, accion: valor }))}
              opciones={opcionesAccion}
            />
          </ColumnaFiltro>
          <ColumnaFiltro>
            <SelectFiltroSac
              id="resultado"
              value={filters.resultado}
              onChange={(valor) => setFilters(prev => ({ ...prev, resultado: valor }))}
              opciones={[
                { valor: '-1', texto: 'Éxitos y errores' },
                { valor: 'EXITO', texto: 'Solo éxitos' },
                { valor: 'ERROR', texto: 'Solo errores' },
              ]}
              icon="solar:shield-warning-outline"
            />
          </ColumnaFiltro>
        </FiltrosSac>
        <TablaSac table={table} columnaAcciones="acciones" />
        <PaginacionSac table={table} onRefresh={() => rangoCompleto && consultar()} />
      </SectionCard>

      {/* MODAL CON EL DETALLE DEL MOVIMIENTO */}
      <Modal show={!!registroDetalle} size="3xl" onClose={() => setRegistroDetalle(null)}>
        <ModalHeader
          icon="solar:document-text-linear"
          title="Detalle del movimiento"
          description="Quién, cuándo, desde dónde y con qué datos se realizó."
        />
        <Modal.Body>
          {registroDetalle && <DetalleBitacora registro={registroDetalle} />}
        </Modal.Body>
      </Modal>

      <GlobalAlert />

      {/* MODAL LOADING */}
      <LoadingModal loading={loading} />

    </>
  );
}

export default page;
