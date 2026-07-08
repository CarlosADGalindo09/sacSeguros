"use client";
import React, { useEffect, useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
  Select,
  Alert,
} from "flowbite-react";
import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
  RadioGroup
} from "@headlessui/react";
import { useCuotasProveedorStore } from "../context"; 
import { tipoDataCuotasProveedor } from "../type/type-cuotas-proveedor";
import { Icon } from '@iconify/react/dist/iconify.js';
import clsx from "clsx";

interface CuotasProveedorFormProp{
    cuotasProveedorToEdit?:Omit<tipoDataCuotasProveedor,'acciones'> | null;
    onClose:()=>void;
}

interface ErrorMessage {
    nomCuotaProveedorErr: string;
    cuotaBasicaNormalProvCPErr: string;
    cuotaTodoRiesgoNormalProvCPErr: string;
    cuotaExpedicionNormalProvCPErr: string;
    cuotaBasicaVariosProvCPErr: string;
    cuotaTodoRiesgoVariosProvCPErr: string;
    cuotaExpedicionVariosProvCPErr: string;
    cuotaBasicaMotoProvCPErr: string;
    cuotaTodoRiesgoMotoProvCPErr: string;
    cuotaExpedicionMotoProvCPErr: string;
    cuotaBasicaVidrioProvCPErr: string;
    cuotaTodoRiesgoVidrioProvCPErr: string;
    cuotaExpedicionVidrioProvCPErr: string;
    cuotaBasicaMineralesProvCPErr: string;
    cuotaTodoRiesgoMineralesProvCPErr: string;
    cuotaExpedicionMineralesProvCPErr: string;
    cuotaContenedoresProvCPErr: string;
    cuotaExpedicionContenedoresProvCPErr: string;
    costoContenedorSecoUnoProvCPErr: string;
    costoContenedorSecoDosProvCPErr: string;
    costoContenedorRefrigeradoProvCPErr: string;
    cuotaMinimaCargaProvCPErr: string;
}

const errorMessage: ErrorMessage = {
    nomCuotaProveedorErr: "",
    cuotaBasicaNormalProvCPErr: "",
    cuotaTodoRiesgoNormalProvCPErr: "",
    cuotaExpedicionNormalProvCPErr: "",
    cuotaBasicaVariosProvCPErr: "",
    cuotaTodoRiesgoVariosProvCPErr: "",
    cuotaExpedicionVariosProvCPErr: "",
    cuotaBasicaMotoProvCPErr: "",
    cuotaTodoRiesgoMotoProvCPErr: "",
    cuotaExpedicionMotoProvCPErr: "",
    cuotaBasicaVidrioProvCPErr: "",
    cuotaTodoRiesgoVidrioProvCPErr: "",
    cuotaExpedicionVidrioProvCPErr: "",
    cuotaBasicaMineralesProvCPErr: "",
    cuotaTodoRiesgoMineralesProvCPErr: "",
    cuotaExpedicionMineralesProvCPErr: "",
    cuotaContenedoresProvCPErr: "",
    cuotaExpedicionContenedoresProvCPErr: "",
    costoContenedorSecoUnoProvCPErr: "",
    costoContenedorSecoDosProvCPErr: "",
    costoContenedorRefrigeradoProvCPErr: "",
    cuotaMinimaCargaProvCPErr: "",
};

const FormCuotaProveedor:React.FC<CuotasProveedorFormProp> = ({onClose,cuotasProveedorToEdit}) => {
    const {addCuotasProveedor,updateCuotasProveedor,alert}=useCuotasProveedorStore();
    const [nomCuotaProveedor,setNomCuotaProveedor]=useState(cuotasProveedorToEdit?.nomCuotaProveedor || '');
    const [cuotaBasicaNormalProvCP,setCuotaBasicaNormalProvCP]=useState(cuotasProveedorToEdit?.cuotaBasicaNormalProvCP || 0);
    const [cuotaTodoRiesgoNormalProvCP,setCuotaTodoRiesgoNormalProvCP]=useState(cuotasProveedorToEdit?.cuotaTodoRiesgoNormalProvCP || 0);
    const [cuotaExpedicionNormalProvCP,setCuotaExpedicionNormalProvCP]=useState(cuotasProveedorToEdit?.cuotaExpedicionNormalProvCP || 0);
    const [cuotaBasicaVariosProvCP,setCuotaBasicaVariosProvCP]=useState(cuotasProveedorToEdit?.cuotaBasicaVariosProvCP || 0);
    const [cuotaTodoRiesgoVariosProvCP,setCuotaTodoRiesgoVariosProvCP]=useState(cuotasProveedorToEdit?.cuotaTodoRiesgoVariosProvCP || 0);
    const [cuotaExpedicionVariosProvCP,setCuotaExpedicionVariosProvCP]=useState(cuotasProveedorToEdit?.cuotaExpedicionVariosProvCP || 0);
    const [cuotaBasicaMotoProvCP,setCuotaBasicaMotoProvCP]=useState(cuotasProveedorToEdit?.cuotaBasicaMotoProvCP || 0);
    const [cuotaTodoRiesgoMotoProvCP,setCuotaTodoRiesgoMotoProvCP]=useState(cuotasProveedorToEdit?.cuotaTodoRiesgoMotoProvCP || 0);
    const [cuotaExpedicionMotoProvCP,setCuotaExpedicionMotoProvCP]=useState(cuotasProveedorToEdit?.cuotaExpedicionMotoProvCP || 0);
    const [cuotaBasicaVidrioProvCP,setCuotaBasicaVidrioProvCP]=useState(cuotasProveedorToEdit?.cuotaBasicaVidrioProvCP || 0);
    const [cuotaTodoRiesgoVidrioProvCP,setCuotaTodoRiesgoVidrioProvCP]=useState(cuotasProveedorToEdit?.cuotaTodoRiesgoVidrioProvCP || 0);
    const [cuotaExpedicionVidrioProvCP,setCuotaExpedicionVidrioProvCP]=useState(cuotasProveedorToEdit?.cuotaExpedicionVidrioProvCP || 0);
    const [cuotaBasicaMineralesProvCP,setCuotaBasicaMineralesProvCP]=useState(cuotasProveedorToEdit?.cuotaBasicaMineralesProvCP || 0);
    const [cuotaTodoRiesgoMineralesProvCP,setCuotaTodoRiesgoMineralesProvCP]=useState(cuotasProveedorToEdit?.cuotaTodoRiesgoMineralesProvCP || 0);
    const [cuotaExpedicionMineralesProvCP,setCuotaExpedicionMineralesProvCP]=useState(cuotasProveedorToEdit?.cuotaExpedicionMineralesProvCP || 0);
    const [cuotaContenedoresProvCP,setCuotaContenedoresProvCP]=useState(cuotasProveedorToEdit?.cuotaContenedoresProvCP || 0);
    const [cuotaExpedicionContenedoresProvCP,setCuotaExpedicionContenedoresProvCP]=useState(cuotasProveedorToEdit?.cuotaExpedicionContenedoresProvCP || 0);
    const [costoContenedorSecoUnoProvCP,setCostoContenedorSecoUnoProvCP]=useState(cuotasProveedorToEdit?.costoContenedorSecoUnoProvCP || 0);
    const [costoContenedorSecoDosProvCP,setCostoContenedorSecoDosProvCP]=useState(cuotasProveedorToEdit?.costoContenedorSecoDosProvCP || 0);
    const [costoContenedorRefrigeradoProvCP,setCostoContenedorRefrigeradoProvCP]=useState(cuotasProveedorToEdit?.costoContenedorRefrigeradoProvCP || 0);
    const [cuotaMinimaCargaProvCP,setCuotaMinimaCargaProvCP]=useState(cuotasProveedorToEdit?.cuotaMinimaCargaProvCP || 0);
    const [errorMessages, setErrorMessages] = useState(errorMessage);


    const handleSubmit = async (e: { preventDefault: () => void }) => {
        e.preventDefault();

        const error: ErrorMessage = {
            nomCuotaProveedorErr: "",
            cuotaBasicaNormalProvCPErr: "",
            cuotaTodoRiesgoNormalProvCPErr: "",
            cuotaExpedicionNormalProvCPErr: "",
            cuotaBasicaVariosProvCPErr: "",
            cuotaTodoRiesgoVariosProvCPErr: "",
            cuotaExpedicionVariosProvCPErr: "",
            cuotaBasicaMotoProvCPErr: "",
            cuotaTodoRiesgoMotoProvCPErr: "",
            cuotaExpedicionMotoProvCPErr: "",
            cuotaBasicaVidrioProvCPErr: "",
            cuotaTodoRiesgoVidrioProvCPErr: "",
            cuotaExpedicionVidrioProvCPErr: "",
            cuotaBasicaMineralesProvCPErr: "",
            cuotaTodoRiesgoMineralesProvCPErr: "",
            cuotaExpedicionMineralesProvCPErr: "",
            cuotaContenedoresProvCPErr: "",
            cuotaExpedicionContenedoresProvCPErr: "",
            costoContenedorSecoUnoProvCPErr: "",
            costoContenedorSecoDosProvCPErr: "",
            costoContenedorRefrigeradoProvCPErr: "",
            cuotaMinimaCargaProvCPErr: "",
        };

        if (!nomCuotaProveedor.trim()) {
            error.nomCuotaProveedorErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (String(cuotaBasicaNormalProvCP).length<1){
            error.cuotaBasicaNormalProvCPErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaBasicaNormalProvCP) < 0){
            error.cuotaBasicaNormalProvCPErr = "La cuota no puede ser negativa";
            setErrorMessages(error);
        } else if (String(cuotaTodoRiesgoNormalProvCP).length<1){
            error.cuotaTodoRiesgoNormalProvCPErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaTodoRiesgoNormalProvCP) < 0){
            error.cuotaTodoRiesgoNormalProvCPErr = "La cuota no puede ser negativa";
            setErrorMessages(error);
        } else if (String(cuotaExpedicionNormalProvCP).length<1){
            error.cuotaExpedicionNormalProvCPErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaExpedicionNormalProvCP) < 0){
            error.cuotaExpedicionNormalProvCPErr = "La cuota no puede ser negativa";
            setErrorMessages(error);
        } else if (String(cuotaBasicaVariosProvCP).length<1){
            error.cuotaBasicaVariosProvCPErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaBasicaVariosProvCP) < 0){
            error.cuotaBasicaVariosProvCPErr = "La cuota no puede ser negativa";
            setErrorMessages(error);
        } else if (String(cuotaTodoRiesgoVariosProvCP).length<1){
            error.cuotaTodoRiesgoVariosProvCPErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaTodoRiesgoVariosProvCP) < 0){
            error.cuotaTodoRiesgoVariosProvCPErr = "La cuota no puede ser negativa";
            setErrorMessages(error);
        } else if (String(cuotaExpedicionVariosProvCP).length<1){
            error.cuotaExpedicionVariosProvCPErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaExpedicionVariosProvCP) < 0){
            error.cuotaExpedicionVariosProvCPErr = "La cuota no puede ser negativa";
            setErrorMessages(error);
        } else if (String(cuotaBasicaMotoProvCP).length<1){
            error.cuotaBasicaMotoProvCPErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaBasicaMotoProvCP) < 0){
            error.cuotaBasicaMotoProvCPErr = "La cuota no puede ser negativa";
            setErrorMessages(error);
        } else if (String(cuotaTodoRiesgoMotoProvCP).length<1){
            error.cuotaTodoRiesgoMotoProvCPErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaTodoRiesgoMotoProvCP) < 0){
            error.cuotaTodoRiesgoMotoProvCPErr = "La cuota no puede ser negativa";
            setErrorMessages(error);
        } else if (String(cuotaExpedicionMotoProvCP).length<1){
            error.cuotaExpedicionMotoProvCPErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaExpedicionMotoProvCP) < 0){
            error.cuotaExpedicionMotoProvCPErr = "La cuota no puede ser negativa";
            setErrorMessages(error);
        } else if (String(cuotaBasicaVidrioProvCP).length<1){
            error.cuotaBasicaVidrioProvCPErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaBasicaVidrioProvCP) < 0){
            error.cuotaBasicaVidrioProvCPErr = "La cuota no puede ser negativa";
            setErrorMessages(error);
        } else if (String(cuotaTodoRiesgoVidrioProvCP).length<1){
            error.cuotaTodoRiesgoVidrioProvCPErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaTodoRiesgoVidrioProvCP) < 0){
            error.cuotaTodoRiesgoVidrioProvCPErr = "La cuota no puede ser negativa";
            setErrorMessages(error);
        } else if (String(cuotaExpedicionVidrioProvCP).length<1){
            error.cuotaExpedicionVidrioProvCPErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaExpedicionVidrioProvCP) < 0){
            error.cuotaExpedicionVidrioProvCPErr = "La cuota no puede ser negativa";
            setErrorMessages(error);
        } else if (String(cuotaBasicaMineralesProvCP).length<1){
            error.cuotaBasicaMineralesProvCPErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaBasicaMineralesProvCP) < 0){
            error.cuotaBasicaMineralesProvCPErr = "La cuota no puede ser negativa";
            setErrorMessages(error);
        } else if (String(cuotaTodoRiesgoMineralesProvCP).length<1){
            error.cuotaTodoRiesgoMineralesProvCPErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaTodoRiesgoMineralesProvCP) < 0){
            error.cuotaTodoRiesgoMineralesProvCPErr = "La cuota no puede ser negativa";
            setErrorMessages(error);
        } else if (String(cuotaExpedicionMineralesProvCP).length<1){
            error.cuotaExpedicionMineralesProvCPErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaExpedicionMineralesProvCP) < 0){
            error.cuotaExpedicionMineralesProvCPErr = "La cuota no puede ser negativa";
            setErrorMessages(error);
        } else if (String(cuotaContenedoresProvCP).length<1){
            error.cuotaContenedoresProvCPErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaContenedoresProvCP) < 0){
            error.cuotaContenedoresProvCPErr = "La cuota no puede ser negativa";
            setErrorMessages(error);
        } else if (String(cuotaExpedicionContenedoresProvCP).length<1){
            error.cuotaExpedicionContenedoresProvCPErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaExpedicionContenedoresProvCP) < 0){
            error.cuotaExpedicionContenedoresProvCPErr = "La cuota no puede ser negativa";
            setErrorMessages(error);
        } else if (String(costoContenedorSecoUnoProvCP).length<1){
            error.costoContenedorSecoUnoProvCPErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(costoContenedorSecoUnoProvCP) < 0){
            error.costoContenedorSecoUnoProvCPErr = "La cuota no puede ser negativa";
            setErrorMessages(error);
        } else if (String(costoContenedorSecoDosProvCP).length<1){
            error.costoContenedorSecoDosProvCPErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(costoContenedorSecoDosProvCP) < 0){
            error.costoContenedorSecoDosProvCPErr = "La cuota no puede ser negativa";
            setErrorMessages(error);
        } else if (String(costoContenedorRefrigeradoProvCP).length<1){
            error.costoContenedorRefrigeradoProvCPErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(costoContenedorRefrigeradoProvCP) < 0){
            error.costoContenedorRefrigeradoProvCPErr = "La cuota no puede ser negativa";
            setErrorMessages(error);
        } else if (String(cuotaMinimaCargaProvCP).length<1){
            error.cuotaMinimaCargaProvCPErr = "Campo obligatorio";
            setErrorMessages(error);
        } else if (Number(cuotaMinimaCargaProvCP) < 0){
            error.cuotaMinimaCargaProvCPErr = "La cuota no puede ser negativa";
            setErrorMessages(error);
        } else{

            const sinError: ErrorMessage = {
                nomCuotaProveedorErr: "",
                cuotaBasicaNormalProvCPErr: "",
                cuotaTodoRiesgoNormalProvCPErr: "",
                cuotaExpedicionNormalProvCPErr: "",
                cuotaBasicaVariosProvCPErr: "",
                cuotaTodoRiesgoVariosProvCPErr: "",
                cuotaExpedicionVariosProvCPErr: "",
                cuotaBasicaMotoProvCPErr: "",
                cuotaTodoRiesgoMotoProvCPErr: "",
                cuotaExpedicionMotoProvCPErr: "",
                cuotaBasicaVidrioProvCPErr: "",
                cuotaTodoRiesgoVidrioProvCPErr: "",
                cuotaExpedicionVidrioProvCPErr: "",
                cuotaBasicaMineralesProvCPErr: "",
                cuotaTodoRiesgoMineralesProvCPErr: "",
                cuotaExpedicionMineralesProvCPErr: "",
                cuotaContenedoresProvCPErr: "",
                cuotaExpedicionContenedoresProvCPErr: "",
                costoContenedorSecoUnoProvCPErr: "",
                costoContenedorSecoDosProvCPErr: "",
                costoContenedorRefrigeradoProvCPErr: "",
                cuotaMinimaCargaProvCPErr: "",
            };

            setErrorMessages(sinError);

            const formCuotaProveedor = {nomCuotaProveedor,cuotaBasicaNormalProvCP,cuotaTodoRiesgoNormalProvCP,cuotaExpedicionNormalProvCP,cuotaBasicaVariosProvCP,cuotaTodoRiesgoVariosProvCP,cuotaExpedicionVariosProvCP,cuotaBasicaMotoProvCP,cuotaTodoRiesgoMotoProvCP,cuotaExpedicionMotoProvCP,cuotaBasicaVidrioProvCP,cuotaTodoRiesgoVidrioProvCP,cuotaExpedicionVidrioProvCP,cuotaBasicaMineralesProvCP,cuotaTodoRiesgoMineralesProvCP,cuotaExpedicionMineralesProvCP,cuotaContenedoresProvCP,cuotaExpedicionContenedoresProvCP,costoContenedorSecoUnoProvCP,costoContenedorSecoDosProvCP,costoContenedorRefrigeradoProvCP,cuotaMinimaCargaProvCP}
        
            if(cuotasProveedorToEdit?.idCuotaProveedor){
            await updateCuotasProveedor(cuotasProveedorToEdit.idCuotaProveedor,formCuotaProveedor);
            }else{
            await addCuotasProveedor(formCuotaProveedor);
            }
            onClose();

        }
    };

    return (
        <>
        <div>
            <form onSubmit={handleSubmit}>

                <div className="grid grid-cols-12 gap-6">

                    <div className="md:col-span-6 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Nombre:
                        </label>
                        <TextInput
                            name="nomCuotaProveedor"
                            className="form-control"
                            type="text"
                            onChange={(e)=>setNomCuotaProveedor(e.target.value.toUpperCase())}
                            value={nomCuotaProveedor}
                            maxLength={60}
                            required
                        />
                        <span className="text-red-500">{errorMessages.nomCuotaProveedorErr}</span>
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota básica:
                        </label>
                        <TextInput
                            name="cuotaBasicaNormalProvCP"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaBasicaNormalProvCP(e.target.value)}
                            value={cuotaBasicaNormalProvCP}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaBasicaNormalProvCPErr}</span>
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota todo riesgo:
                        </label>
                        <TextInput
                            name="cuotaTodoRiesgoNormalProvCP"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaTodoRiesgoNormalProvCP(e.target.value)}
                            value={cuotaTodoRiesgoNormalProvCP}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaTodoRiesgoNormalProvCPErr}</span>
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota expedición:
                        </label>
                        <TextInput
                            name="cuotaExpedicionNormalProvCP"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaExpedicionNormalProvCP(e.target.value)}
                            value={cuotaExpedicionNormalProvCP}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaExpedicionNormalProvCPErr}</span>
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota básica especial:
                        </label>
                        <TextInput
                            name="cuotaBasicaVariosProvCP"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaBasicaVariosProvCP(e.target.value)}
                            value={cuotaBasicaVariosProvCP}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaBasicaVariosProvCPErr}</span>
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota todo riesgo especial:
                        </label>
                        <TextInput
                            name="cuotaTodoRiesgoVariosProvCP"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaTodoRiesgoVariosProvCP(e.target.value)}
                            value={cuotaTodoRiesgoVariosProvCP}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaTodoRiesgoVariosProvCPErr}</span>
                    </div>

                    <div className="md:col-span-3 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota expedición especial:
                        </label>
                        <TextInput
                            name="cuotaExpedicionVariosProvCP"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaExpedicionVariosProvCP(e.target.value)}
                            value={cuotaExpedicionVariosProvCP}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaExpedicionVariosProvCPErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota básica especial motos:
                        </label>
                        <TextInput
                            name="cuotaBasicaMotoProvCP"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaBasicaMotoProvCP(e.target.value)}
                            value={cuotaBasicaMotoProvCP}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaBasicaMotoProvCPErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Todo riesgo especial motos:
                        </label>
                        <TextInput
                            name="cuotaTodoRiesgoMotoProvCP"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaTodoRiesgoMotoProvCP(e.target.value)}
                            value={cuotaTodoRiesgoMotoProvCP}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaTodoRiesgoMotoProvCPErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota expedición especial motos:
                        </label>
                        <TextInput
                            name="cuotaExpedicionMotoProvCP"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaExpedicionMotoProvCP(e.target.value)}
                            value={cuotaExpedicionMotoProvCP}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaExpedicionMotoProvCPErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota básica especial vidrio:
                        </label>
                        <TextInput
                            name="cuotaBasicaVidrioProvCP"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaBasicaVidrioProvCP(e.target.value)}
                            value={cuotaBasicaVidrioProvCP}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaBasicaVidrioProvCPErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota todo riesgo especial vidrio:
                        </label>
                        <TextInput
                            name="cuotaTodoRiesgoVidrioProvCP"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaTodoRiesgoVidrioProvCP(e.target.value)}
                            value={cuotaTodoRiesgoVidrioProvCP}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaTodoRiesgoVidrioProvCPErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota expedición especial vidrio:
                        </label>
                        <TextInput
                            name="cuotaExpedicionVidrioProvCP"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaExpedicionVidrioProvCP(e.target.value)}
                            value={cuotaExpedicionVidrioProvCP}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaExpedicionVidrioProvCPErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota básica especial minerales:
                        </label>
                        <TextInput
                            name="cuotaBasicaMineralesProvCP"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaBasicaMineralesProvCP(e.target.value)}
                            value={cuotaBasicaMineralesProvCP}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaBasicaMineralesProvCPErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Todo riesgo especial minerales:
                        </label>
                        <TextInput
                            name="cuotaTodoRiesgoMineralesProvCP"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaTodoRiesgoMineralesProvCP(e.target.value)}
                            value={cuotaTodoRiesgoMineralesProvCP}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaTodoRiesgoMineralesProvCPErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota expedición especial minerales:
                        </label>
                        <TextInput
                            name="cuotaExpedicionMineralesProvCP"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaExpedicionMineralesProvCP(e.target.value)}
                            value={cuotaExpedicionMineralesProvCP}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaExpedicionMineralesProvCPErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota contenedores:
                        </label>
                        <TextInput
                            name="cuotaContenedoresProvCP"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaContenedoresProvCP(e.target.value)}
                            value={cuotaContenedoresProvCP}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaContenedoresProvCPErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota expedición contenedores:
                        </label>
                        <TextInput
                            name="cuotaExpedicionContenedoresProvCP"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaExpedicionContenedoresProvCP(e.target.value)}
                            value={cuotaExpedicionContenedoresProvCP}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaExpedicionContenedoresProvCPErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Costo contendor seco uno:
                        </label>
                        <TextInput
                            name="costoContenedorSecoUnoProvCP"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCostoContenedorSecoUnoProvCP(e.target.value)}
                            value={costoContenedorSecoUnoProvCP}
                            required
                        />
                        <span className="text-red-500">{errorMessages.costoContenedorSecoUnoProvCPErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Costo contenedor seco dos:
                        </label>
                        <TextInput
                            name="costoContenedorSecoDosProvCP"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCostoContenedorSecoDosProvCP(e.target.value)}
                            value={costoContenedorSecoDosProvCP}
                            required
                        />
                        <span className="text-red-500">{errorMessages.costoContenedorSecoDosProvCPErr}</span>
                    </div>
                    
                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Costo conteendor refrigerado:
                        </label>
                        <TextInput
                            name="costoContenedorRefrigeradoProvCP"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCostoContenedorRefrigeradoProvCP(e.target.value)}
                            value={costoContenedorRefrigeradoProvCP}
                            required
                        />
                        <span className="text-red-500">{errorMessages.costoContenedorRefrigeradoProvCPErr}</span>
                    </div>

                    <div className="md:col-span-4 col-span-12">
                        <label htmlFor="" className="mb-2 block capitalize text-black">
                            <span className="text-red-500">*</span>Cuota miníma solicitudes:
                        </label>
                        <TextInput
                            name="cuotaMinimaCargaProvCP"
                            className="form-control"
                            type="number"
                            onChange={(e)=>setCuotaMinimaCargaProvCP(e.target.value)}
                            value={cuotaMinimaCargaProvCP}
                            required
                        />
                        <span className="text-red-500">{errorMessages.cuotaMinimaCargaProvCPErr}</span>
                    </div>

                </div>

                <div className="md:col-span-6 col-span-12 pt-3">
                Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
                </div>
                <Modal.Footer className="p-0 pt-6">
                <Button color={"primary"} className="bg-primary" type="submit">
                    <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> {cuotasProveedorToEdit ? 'Actualizar' : 'Agregar'}
                </Button>
                <Button color="error" onClick={onClose}>
                    <Icon icon='ic:baseline-cancel' className="text-base me-1" width={24} /> Cancelar
                </Button>
                </Modal.Footer>
            </form>
        </div>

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
};
export default FormCuotaProveedor;