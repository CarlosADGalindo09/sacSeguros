"use client";
import { useShallow } from 'zustand/react/shallow';
import React, { useEffect } from "react";
import { Button, Tabs } from "flowbite-react";
import SectionCard from "@/app/components/section-card-page/section-card";
import { useClienteStore } from "../../context";
import FormDomicilioCliente from "../../components/table-domicilio-c";
import FormComisionistaCliente from "../../components/table-comisionista-c";
import FormDistribuidorCliente from "../../components/table-distribuidor-c";
import { Icon } from "@/lib/iconos";
import { redirect, usePathname } from "next/navigation";
import GlobalAlert from "@/hooks/globalAlert";
import LoadingModal from "@/app/components/modal-loading/modal-loading";
import { useHomeStore } from "@/app/(DashboardLayout)/home/context";

function page() {
    const pathName = usePathname();
    const idString = pathName.split("/").pop();
    const idNum=Number(idString);

    const { clienteDetalles, getClienteDetalles } = useClienteStore(useShallow((s) => ({ clienteDetalles: s.clienteDetalles, getClienteDetalles: s.getClienteDetalles })));

    const loading = useHomeStore((s) => s.loading);

    /* ABRIMOS LA VENTANA MODAL DE UPDATE */
    const returnCliente = () => {
        redirect(`/catalogos/clientes`);
    };

    useEffect(()=>{
        /* CARGAMOS LA LISTA DE REGISTROS */
        getClienteDetalles(idNum);
        //MEM-02: AL SALIR SE CANCELA LA CONSULTA PENDIENTE
        return () => useClienteStore.getState().cancelarClienteDetalles();
    },[]);

  return (
    <>
      {/* CUERPO DE PAGINA */}
      <SectionCard
        title="Detalles del cliente"
        description="Comisionistas, distribuidores y domicilios del cliente."
        icon="solar:buildings-2-outline"
      >
        <div className="px-5 pb-5">
        <div className="grid grid-cols-12 gap-6">

          <div className="sm:col-span-1 col-span-12">
            <Button className="h-14 w-14" color={"primary"} onClick={returnCliente} title="Regresar">
              <Icon icon='ic:outline-arrow-back-ios' className="text-base me-1" width={30} />
            </Button>
          </div>

          <div className="md:col-span-5 col-span-12">
            <h6 className="text-base">Cliente:</h6>
            <p className="text-sm ">{clienteDetalles.nomCliente}</p>
          </div>

          <div className="md:col-span-3 col-span-12">
            <h6 className="text-base">RFC:</h6>
            <p className="text-sm ">{clienteDetalles.rfcC}</p>
          </div>

          <div className="md:col-span-3 col-span-12">
            <h6 className="text-base">Correo:</h6>
            <p className="text-sm ">{clienteDetalles.correoC}</p>
          </div>

        </div>

        <Tabs aria-label="Tabs with underline" variant="underline">
        
          <Tabs.Item
          active
          title="Comisionistas"
          icon={() => <Icon icon="ic:sharp-person" height={20} />}
          >
              <FormComisionistaCliente />
          </Tabs.Item>

          <Tabs.Item
          title="Distribuidores"
          icon={() => <Icon icon="mdi:arrow-expand-all" height={20} />}
          >
              <FormDistribuidorCliente />
          </Tabs.Item>

          <Tabs.Item
          title="Domicilios"
          icon={() => <Icon icon="ic:baseline-place" height={20} />}
          >
              <FormDomicilioCliente />
          </Tabs.Item>
      </Tabs>
        </div>
      </SectionCard>
      
      {/* ALERTAS DE ACCION */}
      <GlobalAlert />

      {/* MODAL LOADING */}
      <LoadingModal loading={loading} />
    </>
  );
}

export default page;