'use client'
import { useShallow } from 'zustand/react/shallow';
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Container,
  Snowflake,
  Fuel,
  Package,
  ShieldCheck,
  Wallet,
  TrendingUp,
  TrendingDown,
  Users,
  ArrowUpRight,
  ArrowDownRight,
  Boxes,
  Search,
  Filter,
  File,
  Lock,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { formatearComoPesos } from "@/app/api/globalFetcher";
import TarjetaIndicador from "./components/tarjeta-indicador";
import TarjetaTotal from "./components/tarjeta-total";
import TablaRanking from "./components/tabla-ranking";
import { useDashboardStore } from "./context";
import { tipoDataIndicadorDashboard } from "./type/type-indicador";
import TablaClienteNoAsegura from "./components/tabla-cliente-no-asegura";
import TablaFacturaVencida from "./components/tabla-facturas-vencidas";
import TablaSolicitudesPendientes from "./components/tabla-solicitudes-pendientes";
import TablaClientesBloqueados from "./components/tabla-clientes-bloqueados";

export default function Dashboard() {
  const { getDatosMensualesPagosReales, datosMensualesPagosReales, getDatosMensualesFacturado, datosMensualesFacturado, getClienteMayor, clientesMayor, getClienteNoAsegura, clientesNoAsegura, getMercanciaMayor, mercanciasMayor, getMercanciaMenor, mercanciasMenor, getCategorias, categorias, getFacturasVencidas, facturasVencidas, getSolicitudesPendientes, solicitudesPendientes, getClientesBloqueados, clientesBloqueados } = useDashboardStore(useShallow((s) => ({ getDatosMensualesPagosReales: s.getDatosMensualesPagosReales, datosMensualesPagosReales: s.datosMensualesPagosReales, getDatosMensualesFacturado: s.getDatosMensualesFacturado, datosMensualesFacturado: s.datosMensualesFacturado, getClienteMayor: s.getClienteMayor, clientesMayor: s.clientesMayor, getClienteNoAsegura: s.getClienteNoAsegura, clientesNoAsegura: s.clientesNoAsegura, getMercanciaMayor: s.getMercanciaMayor, mercanciasMayor: s.mercanciasMayor, getMercanciaMenor: s.getMercanciaMenor, mercanciasMenor: s.mercanciasMenor, getCategorias: s.getCategorias, categorias: s.categorias, getFacturasVencidas: s.getFacturasVencidas, facturasVencidas: s.facturasVencidas, getSolicitudesPendientes: s.getSolicitudesPendientes, solicitudesPendientes: s.solicitudesPendientes, getClientesBloqueados: s.getClientesBloqueados, clientesBloqueados: s.clientesBloqueados })));

  const fechaActual = new Date();
  const mes = fechaActual.getMonth();
  const ultimoDia = new Date(fechaActual.getFullYear(), mes + 1, 0).getDate();

  let mesVar = String(mes+1);

  if(mes+1<10){
    mesVar='0'+mesVar;
  }
  
  const [fechaDesde, setFechaDesde] = useState(
    `${fechaActual.getFullYear()}-${mesVar}-01`
  );
  const [fechaHasta, setFechaHasta] = useState(
    `${fechaActual.getFullYear()}-${mesVar}-${ultimoDia}`
  );

  const [filtroAplicado, setFiltroAplicado] = useState({
    desde: `${fechaActual.getFullYear()}-${mesVar}-01`,
    hasta: `${fechaActual.getFullYear()}-${mesVar}-${ultimoDia}`,
  });

  const anioActual = Number(filtroAplicado.desde.slice(0, 4));
  const anioAnterior = anioActual - 1;

  const { totalGeneral, totalNeto, totalCantidad } = useMemo(() => {
    const totales = categorias.reduce(
      (total, item) => ({
        totalGeneral: item.titulo==='Carga' || item.titulo==='Deducible' ? total.totalGeneral + (Number(item.monto) || 0) : total.totalGeneral,
        totalNeto: item.titulo==='Carga' || item.titulo==='Deducible' ? total.totalNeto + (Number(item.neto) || 0) : total.totalNeto,
        totalCantidad: item.titulo==='Carga' || item.titulo==='Deducible' ? total.totalCantidad + (Number(item.cantidad) || 0) : total.totalCantidad,
      }),
      {
        totalGeneral: 0,
        totalNeto: 0,
        totalCantidad: 0,
      }
    );

    return totales;
  }, [categorias]);

  const datosGraficaPagosReales = useMemo(
    () =>
      datosMensualesPagosReales.map((dato, indice) => ({
        ...dato,
        actual:
          anioActual === fechaActual.getFullYear() &&
          indice > fechaActual.getMonth()
            ? 0
            : dato.actual,
      })),
    [datosMensualesPagosReales]
  );

  const datosGraficaFacturado = useMemo(
    () =>
      datosMensualesFacturado.map((dato, indice) => ({
        ...dato,
        actual:
          anioActual === fechaActual.getFullYear() &&
          indice > fechaActual.getMonth()
            ? 0
            : dato.actual,
      })),
    [datosMensualesFacturado]
  );

  const aplicarFiltro = () => {
    if (!fechaDesde || !fechaHasta || fechaDesde > fechaHasta) {
      return;
    }

    setFiltroAplicado({
      desde: fechaDesde,
      hasta: fechaHasta,
    });

    proceso(fechaDesde,fechaHasta);
  };

  const limpiarFiltro = () => {
    const desde = `${fechaActual.getFullYear()}-${mesVar}-01`;
    const hasta = `${fechaActual.getFullYear()}-${mesVar}-${ultimoDia}`;

    setFechaDesde(desde);
    setFechaHasta(hasta);
    setFiltroAplicado({ desde, hasta });

    proceso(desde,hasta);
  };

  const proceso = (fechaInicio:string,fechaFin:string) => {
    getClienteMayor(fechaInicio,fechaFin);
    getMercanciaMayor(fechaInicio,fechaFin);
    getMercanciaMenor(fechaInicio,fechaFin);
    getCategorias(fechaInicio,fechaFin);
  }

  useEffect(() => {
    getDatosMensualesPagosReales();
    getDatosMensualesFacturado();
    getClienteNoAsegura();
    getFacturasVencidas();
    getSolicitudesPendientes();
    getClientesBloqueados();

    getClienteMayor(fechaDesde,fechaHasta);
    getMercanciaMayor(fechaDesde,fechaHasta);
    getMercanciaMenor(fechaDesde,fechaHasta);
    getCategorias(fechaDesde,fechaHasta);
  }, []);

  const iconos = [
    Container,
    Snowflake,
    Container,
    Package,
    Package,
  ];

  if (categorias.length < 5) {
    return (
      <div className="space-y-6">
        {/* Encabezado */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-gray-800">
              Panel administrativo
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Consultando información del periodo seleccionado
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-2 shadow-sm">
            <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" />
            <span className="text-xs font-medium text-gray-600">
              Actualizando datos
            </span>
          </div>
        </div>

        {/* Tarjetas skeleton */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="w-full space-y-3">
                  <div className="h-3 w-24 animate-pulse rounded bg-gray-200" />
                  <div className="h-7 w-36 max-w-full animate-pulse rounded-lg bg-gray-200" />
                </div>

                <div className="h-11 w-11 shrink-0 animate-pulse rounded-xl bg-gray-100" />
              </div>

              <div className="mt-6 border-t border-gray-100 pt-4">
                <div className="h-3 w-28 animate-pulse rounded bg-gray-200" />
              </div>
            </div>
          ))}
        </div>

        {/* Indicador inferior */}
        <div className="flex items-center justify-center gap-2 py-3 text-sm text-gray-400">
          <svg
            className="h-4 w-4 animate-spin"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
            />
          </svg>
          Preparando indicadores...
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50/80 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1600px] space-y-7">

        {/* Encabezado y filtros */}
        <header className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-blue-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Resumen general
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              Panel administrativo
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Consulta y analiza el comportamiento de tus operaciones.
            </p>
          </div>

          <div className="">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-800">
              <CalendarDays size={18} className="text-blue-700" />
              Filtrar por rango de fechas

              <span className="ml-auto hidden rounded-lg bg-white px-3 py-2 text-xs font-medium text-gray-500 ring-1 ring-gray-200 sm:block">
                Valores en MXN
              </span>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div>
                <label
                  htmlFor="fechaDesde"
                  className="mb-1.5 block text-xs font-medium text-gray-500"
                >
                  Desde
                </label>
                <input
                  id="fechaDesde"
                  type="date"
                  value={fechaDesde}
                  max={fechaHasta || undefined}
                  onChange={(e) => setFechaDesde(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-40"
                />
              </div>

              <div>
                <label
                  htmlFor="fechaHasta"
                  className="mb-1.5 block text-xs font-medium text-gray-500"
                >
                  Hasta
                </label>
                <input
                  id="fechaHasta"
                  type="date"
                  value={fechaHasta}
                  min={fechaDesde || undefined}
                  onChange={(e) => setFechaHasta(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-40"
                />
              </div>

              <button
                type="button"
                onClick={aplicarFiltro}
                disabled={
                  !fechaDesde ||
                  !fechaHasta ||
                  fechaDesde > fechaHasta
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Filter size={16} />
                Aplicar
              </button>

              <button
                type="button"
                onClick={limpiarFiltro}
                className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
              >
                Limpiar
              </button>
            </div>
          </div>
        </header>

        {/* Indicadores principales */}
        <section>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:grid-cols-6">
            {categorias.slice(0, 5).map((indicador, index) => (
              <TarjetaIndicador
                key={indicador.titulo}
                indicador={indicador}
                icono={iconos[index]}
              />
            ))}

            <TarjetaTotal 
              monto={totalGeneral} 
              neto={totalNeto} 
              cantidad={totalCantidad}
            />
          </div>
        </section>

        {/* Gráfica comparativa pagos reales */}
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Comparativa anual de montos pagado real
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Evolución mensual de las operaciones en pesos mexicanos
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800">
                {anioActual}
              </span>
              <span className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
                {anioAnterior}
              </span>
            </div>
          </div>

          <div className="h-[320px] w-full sm:h-[380px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={datosGraficaPagosReales}
                margin={{
                  top: 10,
                  right: 8,
                  left: 8,
                  bottom: 0,
                }}
                barGap={5}
                barCategoryGap="25%"
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E5E7EB"
                />

                <XAxis
                  dataKey="mes"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#6B7280", fontSize: 12 }}
                  dy={10}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  width={75}
                  tick={{ fill: "#6B7280", fontSize: 11 }}
                  tickFormatter={(valor: number) =>
                    valor >= 1000000
                      ? `$${(valor / 1000000).toFixed(1)} M`
                      : `$${(valor / 1000).toFixed(0)} mil`
                  }
                />

                <Tooltip
                  cursor={{ fill: "#F3F4F6" }}
                  formatter={(valor:any) => [
                    formatearComoPesos(Number(valor)),
                    "Monto",
                  ]}
                  labelFormatter={(mes:any) => `Mes: ${mes}`}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #E5E7EB",
                    boxShadow: "0 8px 25px rgba(0,0,0,0.08)",
                    padding: "12px 16px",
                  }}
                />

                <Legend
                  verticalAlign="top"
                  align="right"
                  height={35}
                  iconType="circle"
                  wrapperStyle={{ fontSize: 12 }}
                  formatter={(valor:any) =>
                    valor === "actual"
                      ? String(anioActual)
                      : String(anioAnterior)
                  }
                />

                <Bar
                  dataKey="actual"
                  name="actual"
                  fill="#1D4ED8"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={24}
                />

                <Bar
                  dataKey="anterior"
                  name="anterior"
                  fill="rgb(244,114,36)"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={24}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-gray-100 pt-4 text-xs text-gray-500">
            <span>Importes expresados en pesos mexicanos (MXN).</span>
            <span>Comparación por mes calendario.</span>
          </div>
        </section>

        {/* Gráfica comparativa pagos reales */}
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Comparativa anual de montos facturados
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Evolución mensual de las facturas en pesos mexicanos
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800">
                {anioActual}
              </span>
              <span className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
                {anioAnterior}
              </span>
            </div>
          </div>

          <div className="h-[320px] w-full sm:h-[380px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={datosGraficaFacturado}
                margin={{
                  top: 10,
                  right: 8,
                  left: 8,
                  bottom: 0,
                }}
                barGap={5}
                barCategoryGap="25%"
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E5E7EB"
                />

                <XAxis
                  dataKey="mes"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#6B7280", fontSize: 12 }}
                  dy={10}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  width={75}
                  tick={{ fill: "#6B7280", fontSize: 11 }}
                  tickFormatter={(valor: number) =>
                    valor >= 1000000
                      ? `$${(valor / 1000000).toFixed(1)} M`
                      : `$${(valor / 1000).toFixed(0)} mil`
                  }
                />

                <Tooltip
                  cursor={{ fill: "#F3F4F6" }}
                  formatter={(valor:any) => [
                    formatearComoPesos(Number(valor)),
                    "Monto",
                  ]}
                  labelFormatter={(mes:any) => `Mes: ${mes}`}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #E5E7EB",
                    boxShadow: "0 8px 25px rgba(0,0,0,0.08)",
                    padding: "12px 16px",
                  }}
                />

                <Legend
                  verticalAlign="top"
                  align="right"
                  height={35}
                  iconType="circle"
                  wrapperStyle={{ fontSize: 12 }}
                  formatter={(valor:any) =>
                    valor === "actual"
                      ? String(anioActual)
                      : String(anioAnterior)
                  }
                />

                <Bar
                  dataKey="actual"
                  name="actual"
                  fill="#1D4ED8"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={24}
                />

                <Bar
                  dataKey="anterior"
                  name="anterior"
                  fill="rgb(244,114,36)"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={24}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-gray-100 pt-4 text-xs text-gray-500">
            <span>Importes expresados en pesos mexicanos (MXN).</span>
            <span>Comparación por mes calendario.</span>
          </div>
        </section>

        {/* Rankings */}
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-bold text-gray-900">
              Análisis de facturas vencidas, clientes bloqueados y lista de solicitudes pendientes.
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Identifica los detalles de cada area.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <TablaFacturaVencida
              titulo="Listado de facturas vencidas"
              subtitulo="Facturas por fecha y monto"
              registros={facturasVencidas}
              icono={File}
            />

            <TablaSolicitudesPendientes
              titulo="Solicitudes pendientes de certificar"
              subtitulo="Analisis de todas las solicitudes pendientes"
              registros={solicitudesPendientes}
              icono={Users}
            />
          </div>

          {/* CLIENTES BLOQUEADOS EN SU PROPIA FILA */}
          <div className="mt-5">
            <TablaClientesBloqueados
              titulo="Lista de clientes bloqueados"
              subtitulo="Facturas pendientes y adeudo de cada cliente"
              registros={clientesBloqueados}
              icono={Lock}
            />
          </div>
        </section>

        {/* Rankings */}
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-bold text-gray-900">
              Análisis de clientes y mercancías
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Identifica los principales generadores de ingresos y las
              operaciones de menor importe.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-5 lg:grid-cols-2">
            <TablaRanking
              titulo="Clientes que más facturan"
              subtitulo="Principales clientes por monto"
              registros={clientesMayor}
              tipo="mayor"
              icono={Users}
            />

            <TablaClienteNoAsegura
              titulo="Clientes que tienen mas de 2 semanas sin asegurar"
              subtitulo="Clientes que no aseguran"
              registros={clientesNoAsegura}
              tipo="menor"
              icono={Users}
            />

            <TablaRanking
              titulo="Mercancías más aseguradas"
              subtitulo="Mercancías con mayor monto acumulado"
              registros={mercanciasMayor}
              tipo="mayor"
              icono={TrendingUp}
            />

            <TablaRanking
              titulo="Mercancías menos aseguradas"
              subtitulo="Mercancías con menor monto acumulado"
              registros={mercanciasMenor}
              tipo="menor"
              icono={TrendingDown}
            />
          </div>
        </section>

        {/* Pie del dashboard */}
        <footer className="flex flex-col gap-2 border-t border-gray-200 pt-5 text-xs text-gray-400 sm:flex-row sm:items-center sm:justify-between">
          <span>Panel administrativo · Resumen de operaciones</span>
          <span>
            Periodo: {filtroAplicado.desde} al {filtroAplicado.hasta}
          </span>
        </footer>
      </div>
    </main>
  );
}
