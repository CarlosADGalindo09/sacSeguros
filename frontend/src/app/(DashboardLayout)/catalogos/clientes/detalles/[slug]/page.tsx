"use client";
import React, { useEffect, useMemo, useState } from "react";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Alert, Badge, Button, Modal, Tabs } from "flowbite-react";
import {
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconEdit,
  IconInfoCircle,
  IconPlus,
  IconSquareX,
} from "@tabler/icons-react";
import TitleIconCard from "@/app/components/shared/TitleIconCard";
import { useClienteStore } from "../../context";
import {tipoDataCliente} from '../../type/type-cliente'
import FormDomicilioCliente from "../../components/table-domicilio-c";
import FormComisionistaCliente from "../../components/table-comisionista-c";
import FormDistribuidorCliente from "../../components/table-distribuidor-c";
import { Icon } from "@iconify/react/dist/iconify.js";
import { redirect, usePathname } from "next/navigation";
import { typeOf } from "react-is";

function page() {
    const pathName = usePathname();
    const idString = pathName.split("/").pop();
    const idNum=Number(idString);
    const {clienteDetalles,loading,error,alert,getClienteDetalles,clearAlert}=useClienteStore();

    /* ABRIMOS LA VENTANA MODAL DE UPDATE */
    const returnCliente = () => {
        redirect(`/catalogos/clientes`);
    };

    useEffect(()=>{
        /* CARGAMOS LA LISTA DE REGISTROS */
        getClienteDetalles(idNum);

        /* ACTIVAN LAS ALERTAS DE MENSAJES DE ACCION */
        if(alert){
        const timer=setTimeout(() => {
        clearAlert();
        }, 3000);
        return ()=> clearTimeout(timer);
        }
    },[getClienteDetalles,alert,clearAlert]);

  return (
    <>
      {/* CUERPO DE PAGINA */}
      <TitleIconCard title="Detalles del cliente" >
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
        
      </TitleIconCard>

      {/* ALERTAS DE ACCION */}
      {alert && (
        <Alert
          color={alert.type}
          rounded
          className="fixed mx-auto start-0 end-0 top-3 w-fit z-50"
          icon={() => (
            <Icon
              icon={alert.icon}
              className="text-green"
              height={25}
            />
          )}
        >
          <span className="ms-2 font-medium">{alert.message}</span>
        </Alert>
      )}
    </>
  );
}

export default page;