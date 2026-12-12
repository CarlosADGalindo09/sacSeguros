"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Button, Modal } from "flowbite-react";
import { Icon } from "@/lib/iconos";
import ModalHeader from "@/app/components/modal-header/modal-header";
import { host } from "@/app/(DashboardLayout)/host.constants";
import { PERFIL_CLIENTE, useSessionStore } from "@/app/auth/context";

interface ClienteSinAsegurar {
  idCliente: number;
  nombre: string;
  rfc: string;
  ultimoCertificado: string;
  diasSinAsegurar: number;
}

interface RespuestaClientesSinAsegurar {
  dias: number;
  clientes: ClienteSinAsegurar[];
}

/**
 * AVISO QUE SE MUESTRA UNA SOLA VEZ DESPUES DE INICIAR SESION (NO EN CADA VISITA AL INICIO):
 * CLIENTES QUE YA HABIAN ASEGURADO Y LLEVAN N DIAS O MAS SIN ASEGURAR (N SE CONFIGURA EN EMPRESA).
 * NO APLICA PARA EL PERSONAL DEL CLIENTE (PERFIL 3).
 * @param bloqueado MIENTRAS OTRO MODAL ESTE ABIERTO (EJ. TERMINOS Y CONDICIONES) NO SE MUESTRA
 */
const ModalClientesSinAsegurar = ({ bloqueado = false }: { bloqueado?: boolean }) => {
  const { user, avisoClientesPendiente, marcarAvisoClientesVisto } = useSessionStore(useShallow((s) => ({ user: s.user, avisoClientesPendiente: s.avisoClientesPendiente, marcarAvisoClientesVisto: s.marcarAvisoClientesVisto })));
  const [datos, setDatos] = useState<RespuestaClientesSinAsegurar | null>(null);

  const aplica = !!user && user.idPerfilU !== PERFIL_CLIENTE && avisoClientesPendiente;

  useEffect(() => {
    if (!aplica) return;

    //SE CANCELA LA PETICION SI EL COMPONENTE SE DESMONTA ANTES DE QUE RESPONDA
    const controller = new AbortController();

    axios
      .get<RespuestaClientesSinAsegurar>(`${host.secret}/dashboard/clientes-sin-asegurar`, {
        withCredentials: true,
        signal: controller.signal,
      })
      .then((response) => {
        if (response.data.clientes.length === 0) {
          marcarAvisoClientesVisto();
          return;
        }
        setDatos(response.data);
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
    setDatos(null);
  };

  if (!aplica || !datos) return null;

  return (
    <Modal show={!bloqueado} size="3xl" onClose={cerrar}>
      <ModalHeader
        icon="solar:bell-bing-outline"
        title="Clientes sin asegurar"
        description={`Clientes que ya aseguraron antes y llevan ${datos.dias} días o más sin asegurar.`}
      />
      <Modal.Body>
        <div className="max-h-[60vh] overflow-auto rounded-xl border border-gray-200">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="sticky top-0 bg-orange-600 text-[11px] uppercase tracking-wide text-white">
              <tr>
                <th className="px-3 py-3 font-semibold">Cliente</th>
                <th className="px-3 py-3 font-semibold">RFC</th>
                <th className="px-3 py-3 text-center font-semibold">Último certificado</th>
                <th className="px-3 py-3 text-center font-semibold">Días sin asegurar</th>
              </tr>
            </thead>
            <tbody>
              {datos.clientes.map((cliente, indice) => (
                <tr key={cliente.idCliente} className={`${indice % 2 === 0 ? "bg-white" : "bg-blue-50/60"} hover:bg-orange-100`}>
                  <td className="px-3 py-2 font-medium text-gray-800">{cliente.nombre}</td>
                  <td className="px-3 py-2 text-gray-600">{cliente.rfc}</td>
                  <td className="px-3 py-2 text-center tabular-nums text-gray-600">{cliente.ultimoCertificado}</td>
                  <td className="px-3 py-2 text-center">
                    <span className="inline-flex rounded-lg bg-red-50 px-2 py-1 text-xs font-bold text-red-700">
                      {cliente.diasSinAsegurar}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-gray-500">{datos.clientes.length} cliente(s)</p>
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

export default ModalClientesSinAsegurar;
