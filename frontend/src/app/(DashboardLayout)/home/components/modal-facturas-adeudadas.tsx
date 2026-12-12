"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Button, Modal } from "flowbite-react";
import { Icon } from "@/lib/iconos";
import ModalHeader from "@/app/components/modal-header/modal-header";
import { host } from "@/app/(DashboardLayout)/host.constants";
import { PERFIL_CLIENTE, useSessionStore } from "@/app/auth/context";

interface FacturaAdeudada {
  idFactura: number;
  folio: string;
  nomCliente: string;
  fechaVencimiento: string;
  vencida: boolean;
  restaF: number;
}

const formatoPesos = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });

/**
 * AVISO QUE SE MUESTRA UNA SOLA VEZ DESPUES DE INICIAR SESION (NO EN CADA VISITA AL INICIO):
 * FACTURAS PENDIENTES DE PAGO DE LOS CLIENTES QUE LE CORRESPONDEN AL USUARIO. SOLO PARA EL PERSONAL DEL CLIENTE (PERFIL 3).
 * @param bloqueado MIENTRAS OTRO MODAL ESTE ABIERTO (EJ. TERMINOS Y CONDICIONES) NO SE MUESTRA
 */
const ModalFacturasAdeudadas = ({ bloqueado = false }: { bloqueado?: boolean }) => {
  const { user, avisoClientesPendiente, marcarAvisoClientesVisto } = useSessionStore(useShallow((s) => ({ user: s.user, avisoClientesPendiente: s.avisoClientesPendiente, marcarAvisoClientesVisto: s.marcarAvisoClientesVisto })));
  const [facturas, setFacturas] = useState<FacturaAdeudada[] | null>(null);

  const aplica = !!user && user.idPerfilU === PERFIL_CLIENTE && avisoClientesPendiente;

  useEffect(() => {
    if (!aplica) return;

    //SE CANCELA LA PETICION SI EL COMPONENTE SE DESMONTA ANTES DE QUE RESPONDA
    const controller = new AbortController();

    axios
      .get<FacturaAdeudada[]>(`${host.secret}/facturas/adeudos-cliente`, {
        withCredentials: true,
        signal: controller.signal,
      })
      .then((response) => {
        if (response.data.length === 0) {
          marcarAvisoClientesVisto();
          return;
        }
        setFacturas(response.data);
      })
      .catch((error) => {
        //EL AVISO ES INFORMATIVO: SI FALLA NO SE INTERRUMPE AL USUARIO, SOLO SE DEJA DE INTENTAR
        if (!axios.isCancel(error)) {
          marcarAvisoClientesVisto();
        }
      });

    return () => controller.abort();
  }, [aplica, marcarAvisoClientesVisto]);

  const cerrar = () => {
    marcarAvisoClientesVisto();
    setFacturas(null);
  };

  if (!aplica || !facturas) return null;

  const total = facturas.reduce((acumulado, factura) => acumulado + factura.restaF, 0);
  const vencidas = facturas.filter((factura) => factura.vencida).length;

  return (
    <Modal show={!bloqueado} size="4xl" onClose={cerrar}>
      <ModalHeader
        icon="solar:bill-list-outline"
        title="Facturas pendientes de pago"
        description="Facturas de tus clientes que tienen saldo por pagar."
      />
      <Modal.Body>
        <div className="max-h-[60vh] overflow-auto rounded-xl border border-gray-200">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="sticky top-0 bg-orange-600 text-[11px] uppercase tracking-wide text-white">
              <tr>
                <th className="px-3 py-3 font-semibold">Folio</th>
                <th className="px-3 py-3 font-semibold">Cliente</th>
                <th className="px-3 py-3 text-center font-semibold">Fecha límite</th>
                <th className="px-3 py-3 text-center font-semibold">Estatus</th>
                <th className="px-3 py-3 text-right font-semibold">Importe adeudado</th>
              </tr>
            </thead>
            <tbody>
              {facturas.map((factura, indice) => (
                <tr key={factura.idFactura} className={`${indice % 2 === 0 ? "bg-white" : "bg-blue-50/60"} hover:bg-orange-100`}>
                  <td className="px-3 py-2 font-medium text-gray-800">{factura.folio}</td>
                  <td className="px-3 py-2 text-gray-600">{factura.nomCliente}</td>
                  <td className="px-3 py-2 text-center tabular-nums text-gray-600">{factura.fechaVencimiento}</td>
                  <td className="px-3 py-2 text-center">
                    {factura.vencida ? (
                      <span className="inline-flex rounded-lg bg-red-50 px-2 py-1 text-xs font-bold text-red-700">VENCIDA</span>
                    ) : (
                      <span className="inline-flex rounded-lg bg-green-50 px-2 py-1 text-xs font-bold text-green-700">POR VENCER</span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums font-medium text-gray-800">{formatoPesos.format(factura.restaF)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
          <span>
            {facturas.length} factura(s), {vencidas} vencida(s)
          </span>
          <span className="text-sm font-bold text-gray-800">Total adeudado: {formatoPesos.format(total)}</span>
        </div>
      </Modal.Body>
      <Modal.Footer className="justify-end">
        <Button color="primary" onClick={cerrar}>
          <Icon icon="solar:check-circle-outline" className="me-2" width={18} />
          Entendido
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default ModalFacturasAdeudadas;
