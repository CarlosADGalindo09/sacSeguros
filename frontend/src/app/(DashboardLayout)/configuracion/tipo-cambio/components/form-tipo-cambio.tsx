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
import { useTipoCambioStore } from "../context"; 
import { Icon } from "@iconify/react/dist/iconify.js";
import FormMoneda from './form-moneda-tc';

interface TipoCambioFormProp{
  onClose:()=>void;
}

interface ErrorMessage {
    idMonedaTCErr: string;
    importeTCErr: string;
}
const errorMessage: ErrorMessage = {
    idMonedaTCErr: "",
    importeTCErr: "",
};

const FormTipoCambio:React.FC<TipoCambioFormProp> = ({onClose,}) => {
  const {monedas,getMonedas,alert,clearAlert}=useTipoCambioStore();
  const [idMonedaTC,setIdMonedaTC]=useState(-1);
  const [importeTC,setImporteTC]=useState('');
  const {addTipoCambio}=useTipoCambioStore();
  const [errorMessages, setErrorMessages] = useState(errorMessage);
  const [isModalOpenMoneda,setIsModalOpenMoneda]=useState(false);
  const [editingMoneda,setEditingMoneda]=useState<null>(null);

  /* CERRAMOS LA VENTANA MODAL DE MONEDA */
  const closeModal=()=>{
    setIsModalOpenMoneda(false);
    getMonedas();
  }

  /* CERRAMOS LA VENTANA MODAL DE ADD */
  const openAddModalMoneda = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsModalOpenMoneda(true);
  };

  //FUNCION PARA ABRIR UNA PESTAÑA CON EL DIARIO OFICIAL DE LA FEDERACION
  const handleOpenDirarioOficial = () => {
    window.open('https://www.dof.gob.mx/indicadores_detalle.php?cod_tipo_indicador=158&dfecha=06%2F11%2F2025&hfecha=06%2F11%2F2025#gsc.tab=0', '_blank', 'noopener,noreferrer');
  };

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    const error: ErrorMessage = {
        idMonedaTCErr: "",
        importeTCErr: "",
    };

    if (idMonedaTC==-1) {
        error.idMonedaTCErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (!importeTC){
        error.importeTCErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (Number(importeTC)<1){
        error.importeTCErr = "No puede ser menor de 1";
        setErrorMessages(error);
    } else{

      const sinError: ErrorMessage = {
        idMonedaTCErr: "",
        importeTCErr: "",
      };

      setErrorMessages(sinError);

      const formTipoCambio = {idMonedaTC,importeTC}
    
      await addTipoCambio(formTipoCambio);
      onClose();
    }
  };

  useEffect(()=>{
    /* CARGAMOS LA LISTA DE REGISTROS */
    getMonedas();
  },[getMonedas]);
    
  return (
    <>
      <div>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-12 gap-6">
            <div className="md:col-span-11 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                  <span className="text-red-500">*</span>Moneda:
              </label>
              <Select
                  id="monedaTipoCambio"
                  className="select-md"
                  name="monedaTipoCambio"
                  onChange={(e)=>setIdMonedaTC(Number(e.target.value))}
                  value={idMonedaTC}
              >
                  <option value="-1">-Selecciona una moneda-</option>
                  {monedas.map((item) => [
                      <option key={item.idMoneda} value={item.idMoneda}>{item.nomMoneda}</option>
                  ])}
              </Select>     
              <span className="text-red-500">{errorMessages.idMonedaTCErr}</span>
            </div>

            <div className="sm:col-span-1 col-span-12">
              <button title="Agregar tipo moneda" className="hover:text-primary pt-8"  onClick={openAddModalMoneda}>
                <Icon icon='ic:baseline-add-circle' className="text-base me-1" width={30} />
              </button>
            </div>

          </div>
            
            <div className="md:col-span-6 col-span-12">
              <label htmlFor="" className="mb-2 block capitalize text-black">
                  <span className="text-red-500">*</span>Importe:
              </label>
              <TextInput
                  name="importeTipoCambio"
                  className="form-control"
                  type="number"
                  onChange={(e)=>setImporteTC(e.target.value)}
                  value={importeTC}
                  maxLength={7}
                  required
              />                    
              <span className="text-red-500">{errorMessages.importeTCErr}</span>
            </div>
            <div className="md:col-span-6 col-span-12 pt-3">
            Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
            </div>
            <Modal.Footer className="p-0 pt-6">
            <Button color={"primary"} className="bg-primary" type="submit">
                <Icon icon='ic:baseline-save' className="text-base me-1" width={24} /> Agregar
            </Button>
            <Button color="error" onClick={onClose}>
                <Icon icon='ic:baseline-cancel' className="text-base me-1" width={24} /> Cancelar
            </Button>
            
            <Button color="info" onClick={handleOpenDirarioOficial}>
                <Icon icon='ic:sharp-newspaper' className="text-base me-1" width={24} /> Diario Oficial
            </Button>
            </Modal.Footer>
        </form>
      </div>

      {/* MODAL PARA AGREGAR O EDITAR */}
      <Modal show={isModalOpenMoneda} onClose={closeModal} >
        <Modal.Header className="pb-0">{'Agregar una moneda'}</Modal.Header>
        <Modal.Body>
          <FormMoneda monedaToEdit={editingMoneda} onClose={closeModal} />
        </Modal.Body>
      </Modal>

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
export default FormTipoCambio;