"use client";
import React, { useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Label,
} from "flowbite-react";
import { useSeguroStore } from "../../context"; 
import { tipoDataTipoVehiculo } from "@/app/(DashboardLayout)/configuracion/vehiculos/type/type-vehiculo";
import { Icon } from "@iconify/react/dist/iconify.js";

interface VehiculoFormProp{
  vehiculoToEdit?:tipoDataTipoVehiculo | null;
  onClose:()=>void;
}

const FormVehiculo:React.FC<VehiculoFormProp> = ({onClose,vehiculoToEdit}) => {
  const [nomVehiculo,setNomVehiculo]=useState(vehiculoToEdit?.nomVehiculo || '')
  const {addVehiculoAdicional}=useSeguroStore();


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if(!nomVehiculo.trim()) return;

    await addVehiculoAdicional(nomVehiculo);

    onClose();
  };

  return (
    <>
        <div>
        <form onSubmit={handleSubmit}>
            <div className="md:col-span-6 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                  <span className="text-red-500">*</span>Tipo de vehículo:
              </label>
              <TextInput
                  name="nomVehiculo"
                  className="form-control"
                  type="text"
                  onChange={(e)=>setNomVehiculo(e.target.value.toUpperCase())}
                  value={nomVehiculo}
                  maxLength={50}
                  required
              />
            </div>
            <div className="md:col-span-6 col-span-12 pt-3">
            Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
            </div>
            <Modal.Footer className="p-0 pt-6">
            <Button color={"primary"} className="bg-primary" type="submit">
                <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> {vehiculoToEdit ? 'Actualizar' : 'Agregar'}
            </Button>
            <Button color="error" onClick={onClose}>
                <Icon icon='ic:baseline-cancel' className="text-base me-1" width={24} /> Cancelar
            </Button>
            </Modal.Footer>
        </form>
        </div>
    </>
  );
};
export default FormVehiculo;