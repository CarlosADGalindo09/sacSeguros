"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useEffect, useMemo, useState } from "react";
import { Button, Modal, Select, TextInput, Textarea } from "flowbite-react";
import { Combobox, ComboboxButton, ComboboxInput, ComboboxOption, ComboboxOptions } from "@headlessui/react";
import clsx from "clsx";
import { Icon } from "@/lib/iconos";
import { formatearComoPesos } from "@/app/api/globalFetcher";
import { useHomeStore } from "../../home/context";
import { useClienteStore } from "../../catalogos/clientes/context";
import { tipoDataCliente } from "../../catalogos/clientes/type/type-cliente";
import { useFacturaStore } from "../context";
import { tipoDataFactura, tipoTasaIva } from "../type/type-factura";
import { coincideBusqueda } from "@/app/components/tabla-sac/filtro-sac";
import { useEnfocarError } from "@/hooks/useEnfocarError";

const OPCIONES_IVA: { valor: tipoTasaIva; texto: string }[] = [
  { valor: "0.16", texto: "IVA 16%" },
  { valor: "0.08", texto: "IVA 8% (frontera)" },
  { valor: "0", texto: "IVA 0%" },
  { valor: "EXENTO", texto: "Exento" },
];

const OPCIONES_RET_IVA = [
  { valor: 0, texto: "Sin retención de IVA" },
  { valor: 0.04, texto: "Retención IVA 4% (fletes)" },
  { valor: 0.106667, texto: "Retención IVA 2/3 (10.6667%)" },
  { valor: 0.16, texto: "Retención IVA 16%" },
];

const OPCIONES_RET_ISR = [
  { valor: 0, texto: "Sin retención de ISR" },
  { valor: 0.0125, texto: "Retención ISR 1.25% (RESICO)" },
  { valor: 0.1, texto: "Retención ISR 10%" },
];

interface RenglonForm {
  clave: number;
  idClaveProductoF: number;
  descripcion: string;
  cantidad: string;
  valorUnitario: string;
  tasaIva: tipoTasaIva;
  tasaRetIva: number;
  tasaRetIsr: number;
}

let siguienteClave = 1;
const renglonVacio = (): RenglonForm => ({
  clave: siguienteClave++,
  idClaveProductoF: -1,
  descripcion: "",
  cantidad: "1",
  valorUnitario: "",
  tasaIva: "0.16",
  tasaRetIva: 0,
  tasaRetIsr: 0,
});

const redondear = (valor: number) => Math.round((valor + Number.EPSILON) * 100) / 100;

//MISMO CALCULO QUE EL BACKEND, SOLO PARA MOSTRAR (EL BACKEND VUELVE A CALCULAR AL GUARDAR)
const calcularRenglon = (renglon: RenglonForm) => {
  const importe = redondear((Number(renglon.cantidad) || 0) * (Number(renglon.valorUnitario) || 0));
  return {
    importe,
    iva: renglon.tasaIva === "EXENTO" ? 0 : redondear(importe * Number(renglon.tasaIva)),
    retIva: redondear(importe * renglon.tasaRetIva),
    retIsr: redondear(importe * renglon.tasaRetIsr),
  };
};

interface FormSolicitudLibreProps {
  //SI SE INDICA, SE EDITA ESA SOLICITUD
  solicitud?: tipoDataFactura | null;
  onClose: () => void;
}

//SOLICITUD DE FACTURA CON CONCEPTOS CAPTURADOS (SERVICIOS, PRODUCTOS, CARGOS VARIOS...). SOLO MXN
export default function FormSolicitudLibre({ solicitud, onClose }: FormSolicitudLibreProps) {
  const { guardarSolicitudLibre, getConceptosFactura, conceptosFactura } = useFacturaStore(useShallow((s) => ({ guardarSolicitudLibre: s.guardarSolicitudLibre, getConceptosFactura: s.getConceptosFactura, conceptosFactura: s.conceptosFactura })));
  const { clientes, getCliente } = useClienteStore(useShallow((s) => ({ clientes: s.clientes, getCliente: s.getCliente })));
  const { clavesServicios, loading } = useHomeStore(useShallow((s) => ({ clavesServicios: s.clavesServicios, loading: s.loading })));

  const [cliente, setCliente] = useState<tipoDataCliente | null>(null);
  const [queryCliente, setQueryCliente] = useState("");
  const [mensajePdf, setMensajePdf] = useState(solicitud?.mensajePdfF ?? "");
  const [renglones, setRenglones] = useState<RenglonForm[]>(() => [renglonVacio()]);
  const [errores, setErrores] = useState<Record<string, string>>({});
  //LAS CLAVES DE errores SON LOS id DE LOS CAMPOS (cliente, clave-3, cantidad-3...)
  useEnfocarError(errores);

  useEffect(() => {
    getCliente();
    if (solicitud?.idFactura) getConceptosFactura(solicitud.idFactura);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  //AL EDITAR SE CARGAN EL CLIENTE Y LOS CONCEPTOS GUARDADOS
  useEffect(() => {
    if (solicitud?.idClienteF && !cliente) {
      setCliente(clientes.find((item) => item.idCliente === solicitud.idClienteF) ?? null);
    }
  }, [clientes, solicitud, cliente]);

  useEffect(() => {
    if (solicitud?.idFactura && conceptosFactura.length) {
      setRenglones(conceptosFactura.map((concepto) => ({
        clave: siguienteClave++,
        idClaveProductoF: concepto.idClaveProducto,
        descripcion: concepto.descripcion,
        cantidad: String(Number(concepto.cantidad)),
        valorUnitario: String(Number(concepto.valorUnitario)),
        tasaIva: concepto.tasaIva,
        tasaRetIva: Number(concepto.tasaRetIva),
        tasaRetIsr: Number(concepto.tasaRetIsr),
      })));
    }
  }, [conceptosFactura, solicitud]);

  const clientesFiltrados = useMemo(
    () => clientes.filter((item) => item.idEstatusC !== 0 && coincideBusqueda(queryCliente, [item.nomCliente, item.rfcC, item.nomClienteBase])).slice(0, 30),
    [clientes, queryCliente],
  );

  const totales = useMemo(() => {
    const suma = renglones.map(calcularRenglon).reduce(
      (total, renglon) => ({
        subtotal: total.subtotal + renglon.importe,
        iva: total.iva + renglon.iva,
        retIva: total.retIva + renglon.retIva,
        retIsr: total.retIsr + renglon.retIsr,
      }),
      { subtotal: 0, iva: 0, retIva: 0, retIsr: 0 },
    );
    return { ...suma, total: redondear(suma.subtotal + suma.iva - suma.retIva - suma.retIsr) };
  }, [renglones]);

  const actualizarRenglon = (clave: number, cambios: Partial<RenglonForm>) => {
    setRenglones((actuales) => actuales.map((renglon) => (renglon.clave === clave ? { ...renglon, ...cambios } : renglon)));
  };

  //AL ELEGIR LA CLAVE SAT SE SUGIERE SU DESCRIPCION SI EL RENGLON NO TIENE UNA
  const seleccionarClave = (renglon: RenglonForm, idClave: number) => {
    const clave = clavesServicios.find((item) => item.idClaveProductoSat === idClave);
    actualizarRenglon(renglon.clave, {
      idClaveProductoF: idClave,
      descripcion: renglon.descripcion.trim() ? renglon.descripcion : clave?.descripcionCPS ?? "",
    });
  };

  const validar = () => {
    const nuevos: Record<string, string> = {};

    if (!cliente?.idCliente) nuevos.cliente = "Selecciona el cliente";

    renglones.forEach((renglon) => {
      //EN EL MISMO ORDEN QUE LOS CAMPOS EN PANTALLA: SE ENFOCA EL PRIMERO CON ERROR
      if (renglon.idClaveProductoF === -1) nuevos[`clave-${renglon.clave}`] = "Selecciona la clave SAT";
      if (!(Number(renglon.cantidad) > 0)) nuevos[`cantidad-${renglon.clave}`] = "Debe ser mayor a 0";
      if (renglon.valorUnitario === "" || Number(renglon.valorUnitario) < 0 || Number.isNaN(Number(renglon.valorUnitario))) nuevos[`valor-${renglon.clave}`] = "Precio no válido";
      if (!renglon.descripcion.trim()) nuevos[`descripcion-${renglon.clave}`] = "Captura la descripción";
    });

    if (!Object.keys(nuevos).length && totales.total <= 0) nuevos.total = "El total de la factura debe ser mayor a 0";

    setErrores(nuevos);
    return Object.keys(nuevos).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (!validar() || !cliente?.idCliente) return;

    const guardado = await guardarSolicitudLibre(
      {
        idClienteF: cliente.idCliente,
        mensajePdfF: mensajePdf.trim() || undefined,
        conceptos: renglones.map((renglon) => ({
          idClaveProductoF: renglon.idClaveProductoF,
          descripcion: renglon.descripcion.trim(),
          cantidad: Number(renglon.cantidad),
          valorUnitario: Number(renglon.valorUnitario),
          tasaIva: renglon.tasaIva,
          tasaRetIva: renglon.tasaRetIva,
          tasaRetIsr: renglon.tasaRetIsr,
        })),
      },
      solicitud?.idFactura,
    );

    if (guardado) onClose();
  };

  const error = (clave: string) => errores[clave] && <span className="mt-1 block text-xs text-red-500">{errores[clave]}</span>;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* CLIENTE */}
      <div className="rounded-xl border border-gray-200 p-5">
        <label className="mb-2 block text-sm font-medium text-gray-700">
          <span className="text-red-500">*</span> Cliente (receptor de la factura)
        </label>
        <Combobox value={cliente} onChange={(valor) => setCliente(valor)} onClose={() => setQueryCliente("")}>
          <div className="relative">
            <ComboboxInput
              id="cliente"
              className={clsx("w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900", "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary")}
              displayValue={(item: tipoDataCliente | null) => (item ? `${item.nomCliente} · ${item.rfcC}` : "")}
              onChange={(event) => setQueryCliente(event.target.value)}
              placeholder="Busca por nombre, RFC o cliente base"
            />
            <ComboboxButton className="group absolute inset-y-0 right-0 px-3">
              <Icon icon="solar:alt-arrow-down-outline" height={20} className="text-gray-500" />
            </ComboboxButton>
          </div>
          <ComboboxOptions anchor="bottom" className="z-[60] max-h-60 w-[var(--input-width)] overflow-auto rounded-lg bg-white py-1 text-sm shadow-lg ring-1 ring-gray-200">
            {clientesFiltrados.map((item) => (
              <ComboboxOption key={item.idCliente} value={item} className="cursor-pointer px-4 py-2 data-[focus]:bg-gray-50 data-[focus]:text-primary">
                <p className="font-medium">{item.nomCliente}</p>
                <p className="text-xs text-gray-500">{item.rfcC} · {item.nomClienteBase}</p>
              </ComboboxOption>
            ))}
          </ComboboxOptions>
        </Combobox>
        {error("cliente")}
        {cliente && (
          <p className="mt-2 text-xs text-gray-500">
            Régimen fiscal {cliente.idRegimenFiscalC} · C.P. {cliente.codigoPostalC} · {cliente.correoC}
          </p>
        )}
      </div>

      {/* CONCEPTOS */}
      <div className="space-y-4">
        {renglones.map((renglon, indice) => {
          const calculado = calcularRenglon(renglon);
          return (
            <div key={renglon.clave} className="rounded-xl border border-gray-200 p-5">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-semibold text-gray-800">Concepto {indice + 1}</p>
                {renglones.length > 1 && (
                  <button type="button" onClick={() => setRenglones((actuales) => actuales.filter((item) => item.clave !== renglon.clave))} className="text-gray-400 hover:text-red-500" title="Quitar concepto">
                    <Icon icon="ic:baseline-delete-forever" width={22} />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-12 md:col-span-6">
                  <label className="mb-1 block text-sm text-gray-700"><span className="text-red-500">*</span> Clave SAT</label>
                  <Select id={`clave-${renglon.clave}`} className="select-md" value={renglon.idClaveProductoF} onChange={(e) => seleccionarClave(renglon, Number(e.target.value))}>
                    <option value={-1}>-Selecciona una clave-</option>
                    {clavesServicios.map((item) => (
                      <option key={item.idClaveProductoSat} value={item.idClaveProductoSat}>
                        {`${item.claveCPS} - ${item.servicioCPS} (${item.unidadCPS})`}
                      </option>
                    ))}
                  </Select>
                  {error(`clave-${renglon.clave}`)}
                </div>

                <div className="col-span-6 md:col-span-3">
                  <label className="mb-1 block text-sm text-gray-700"><span className="text-red-500">*</span> Cantidad</label>
                  <TextInput id={`cantidad-${renglon.clave}`} type="number" min="0" step="any" className="form-control" value={renglon.cantidad} onChange={(e) => actualizarRenglon(renglon.clave, { cantidad: e.target.value })} />
                  {error(`cantidad-${renglon.clave}`)}
                </div>

                <div className="col-span-6 md:col-span-3">
                  <label className="mb-1 block text-sm text-gray-700"><span className="text-red-500">*</span> Precio unitario (sin IVA)</label>
                  <TextInput id={`valor-${renglon.clave}`} type="number" min="0" step="any" className="form-control" value={renglon.valorUnitario} onChange={(e) => actualizarRenglon(renglon.clave, { valorUnitario: e.target.value })} />
                  {error(`valor-${renglon.clave}`)}
                </div>

                <div className="col-span-12">
                  <label className="mb-1 block text-sm text-gray-700"><span className="text-red-500">*</span> Descripción (aparece en la factura)</label>
                  <Textarea id={`descripcion-${renglon.clave}`} rows={2} maxLength={1000} value={renglon.descripcion} onChange={(e) => actualizarRenglon(renglon.clave, { descripcion: e.target.value.toUpperCase() })} />
                  {error(`descripcion-${renglon.clave}`)}
                </div>

                <div className="col-span-12 md:col-span-4">
                  <label className="mb-1 block text-sm text-gray-700">IVA</label>
                  <Select className="select-md" value={renglon.tasaIva} onChange={(e) => actualizarRenglon(renglon.clave, { tasaIva: e.target.value as tipoTasaIva })}>
                    {OPCIONES_IVA.map((opcion) => <option key={opcion.valor} value={opcion.valor}>{opcion.texto}</option>)}
                  </Select>
                </div>

                <div className="col-span-12 md:col-span-4">
                  <label className="mb-1 block text-sm text-gray-700">Retención de IVA</label>
                  <Select className="select-md" value={renglon.tasaRetIva} onChange={(e) => actualizarRenglon(renglon.clave, { tasaRetIva: Number(e.target.value) })}>
                    {OPCIONES_RET_IVA.map((opcion) => <option key={opcion.valor} value={opcion.valor}>{opcion.texto}</option>)}
                  </Select>
                </div>

                <div className="col-span-12 md:col-span-4">
                  <label className="mb-1 block text-sm text-gray-700">Retención de ISR</label>
                  <Select className="select-md" value={renglon.tasaRetIsr} onChange={(e) => actualizarRenglon(renglon.clave, { tasaRetIsr: Number(e.target.value) })}>
                    {OPCIONES_RET_ISR.map((opcion) => <option key={opcion.valor} value={opcion.valor}>{opcion.texto}</option>)}
                  </Select>
                </div>
              </div>

              <p className="mt-3 text-right text-xs text-gray-600">
                Importe {formatearComoPesos(calculado.importe)} · IVA {formatearComoPesos(calculado.iva)}
                {calculado.retIva > 0 && ` · Ret. IVA ${formatearComoPesos(calculado.retIva)}`}
                {calculado.retIsr > 0 && ` · Ret. ISR ${formatearComoPesos(calculado.retIsr)}`}
              </p>
            </div>
          );
        })}

        <Button type="button" color="light" onClick={() => setRenglones((actuales) => [...actuales, renglonVacio()])} disabled={renglones.length >= 50}>
          <Icon icon="solar:add-circle-outline" width={18} className="me-2" />
          Agregar concepto
        </Button>
      </div>

      {/* MENSAJE Y TOTALES */}
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 md:col-span-7">
          <label className="mb-1 block text-sm text-gray-700">Mensaje en el PDF (opcional)</label>
          <Textarea rows={4} maxLength={1000} value={mensajePdf} onChange={(e) => setMensajePdf(e.target.value.toUpperCase())} placeholder="Ej. número de pedido, referencia u observaciones" />
        </div>
        <div className="col-span-12 space-y-1 rounded-xl bg-gray-50 p-4 text-sm md:col-span-5">
          <div className="flex justify-between"><span className="text-gray-600">Subtotal</span><span>{formatearComoPesos(totales.subtotal)}</span></div>
          <div className="flex justify-between"><span className="text-gray-600">IVA trasladado</span><span>{formatearComoPesos(totales.iva)}</span></div>
          {totales.retIva > 0 && <div className="flex justify-between"><span className="text-gray-600">IVA retenido</span><span>-{formatearComoPesos(totales.retIva)}</span></div>}
          {totales.retIsr > 0 && <div className="flex justify-between"><span className="text-gray-600">ISR retenido</span><span>-{formatearComoPesos(totales.retIsr)}</span></div>}
          <div className="flex justify-between border-t border-gray-200 pt-2 text-base font-semibold"><span>Total (MXN)</span><span className="text-[rgb(244,114,36)]">{formatearComoPesos(totales.total)}</span></div>
          {error("total")}
        </div>
      </div>

      <Modal.Footer className="-mx-6 -mb-6 justify-end gap-2 border-t border-gray-200 bg-white px-6 py-4">
        <Button color="gray" onClick={onClose}>Cancelar</Button>
        <Button color="primary" type="submit" disabled={loading}>
          {solicitud?.idFactura ? "Actualizar solicitud" : "Crear solicitud"}
        </Button>
      </Modal.Footer>
    </form>
  );
}
