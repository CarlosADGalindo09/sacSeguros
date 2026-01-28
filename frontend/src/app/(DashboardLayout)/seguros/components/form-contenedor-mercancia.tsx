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
import { useSeguroStore } from "../context"; 
import { tipoDataContenedorSeguroMer } from "../type/type-seguro";
import { Icon } from "@iconify/react/dist/iconify.js";

interface ContenedorSeguroMerFormProp{
    contenedorSeguroMerToEdit?:Omit<tipoDataContenedorSeguroMer,'acciones'> | null;
    onClose:()=>void;
}

interface ErrorMessage {
    numContenedorCSMErr: string;
    idContenedorCSMErr: string;
}
const errorMessage: ErrorMessage = {
    numContenedorCSMErr: "",
    idContenedorCSMErr: "",
};

const FormContenedorSeguroMer:React.FC<ContenedorSeguroMerFormProp> = ({onClose,contenedorSeguroMerToEdit}) => {
  const {contenedores,addContenedoresSeguroMer,updateContenedoresSeguroMer,verifyNumContenedorMercancia,alert,clearAlert}=useSeguroStore();
  const [numContenedorCSM,setNumContenedorCSM]=useState(contenedorSeguroMerToEdit?.numContenedorCSM || '');
  const [idContenedorCSM,setIdContenedorCSM]=useState(contenedorSeguroMerToEdit?.idContenedorCSM || -1);
  const [errorMessages, setErrorMessages] = useState(errorMessage);

    function validarNumeroContenedor(containerNumber: string): boolean {
        // 1. Limpiar y validar formato básico (4 letras, 6 dígitos, 1 dígito de control = 11 caracteres)
        const formatoNormalizado = containerNumber.trim().toUpperCase();
        if (!/^[A-Z]{4}\d{7}$/.test(formatoNormalizado)) {
            return false;
        }

        const letras = formatoNormalizado.substring(0, 4);
        const numerosSerie = formatoNormalizado.substring(4, 10);
        const digitoVerificadorUsuario = parseInt(formatoNormalizado.substring(10, 11), 10);

        // 2. Asignación de valores numéricos a las letras (A=10, B=11, ..., Z=38, saltando el 11)
        const valoresLetras: { [key: string]: number } = {
            'A': 10, 'B': 12, 'C': 13, 'D': 14, 'E': 15, 'F': 16, 'G': 17, 'H': 18, 'I': 19, 'J': 20,
            'K': 21, 'L': 23, 'M': 24, 'N': 25, 'O': 26, 'P': 27, 'Q': 28, 'R': 29, 'S': 30, 'T': 31,
            'U': 32, 'V': 34, 'W': 35, 'X': 36, 'Y': 37, 'Z': 38
        };
        
        // 3. Concatenar y asignar pesos posicionales (1, 2, 4, 8, 16, ...)
        const caracteres = (letras + numerosSerie).split('');
        let suma = 0;
        for (let i = 0; i < caracteres.length; i++) {
            let valor: number;
            if (i < 4) {
                valor = valoresLetras[caracteres[i]];
            } else {
                valor = parseInt(caracteres[i], 10);
            }
            
            // Multiplicar por el peso posicional (potencias de 2)
            const peso = Math.pow(2, i);
            suma += valor * peso;
        }

        // 4. Calcular el dígito de control esperado
        // Dividir la suma entre 11 para obtener el resto (módulo)
        const resto = suma % 11;
        let digitoVerificadorEsperado: number;

        if (resto === 10) {
            // Si el resto es 10, el dígito verificador es 0
            digitoVerificadorEsperado = 0;
        } else {
            // En caso contrario, el dígito verificador es el resto
            digitoVerificadorEsperado = resto;
        }

        // 5. Comparar con el dígito de control proporcionado por el usuario
        return digitoVerificadorUsuario === digitoVerificadorEsperado;
    }
  
    const handleBlur = (numContenedor:string) => {
        const validateNumContenedor=validarNumeroContenedor(numContenedor);

        const error: ErrorMessage = {
            numContenedorCSMErr: "",
            idContenedorCSMErr: "",
        }; 

        if (validateNumContenedor==false){
            error.numContenedorCSMErr = "Número de contenedor incorrecto";
            setErrorMessages(error); 
        }else{
            const sinError: ErrorMessage = {
                numContenedorCSMErr: "",
                idContenedorCSMErr: "",
            };

            setErrorMessages(sinError);

            verifyNumContenedorMercancia(numContenedor);

        }
    };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const validateNumContenedor=validarNumeroContenedor(numContenedorCSM);

    const error: ErrorMessage = {
        numContenedorCSMErr: "",
        idContenedorCSMErr: "",
    };

    if (!numContenedorCSM) {
        error.numContenedorCSMErr = "Campo obligatorio";
        setErrorMessages(error);
    } else if (!validateNumContenedor) {
        error.numContenedorCSMErr = "Número de contenedor incorrecto";
        setErrorMessages(error);
    } else if (idContenedorCSM==-1){
        error.idContenedorCSMErr = "Campo obligatorio";
        setErrorMessages(error);
    } else{

      const sinError: ErrorMessage = {
          numContenedorCSMErr: "",
          idContenedorCSMErr: "",
      };

      setErrorMessages(sinError);

      const formContenedorSeguroMer = {numContenedorCSM,idContenedorCSM}
      
      if(contenedorSeguroMerToEdit?.idContenedorSeguroMer){
        await updateContenedoresSeguroMer(contenedorSeguroMerToEdit.idContenedorSeguroMer,formContenedorSeguroMer);
      }else{
        await addContenedoresSeguroMer(formContenedorSeguroMer);
      }
      onClose();

      }
  };

    useEffect(()=>{
        /* ACTIVAN LAS ALERTAS DE MENSAJES DE ACCION */
        if(alert){
        const timer=setTimeout(() => {
        clearAlert();
        }, 3000);
        return ()=> clearTimeout(timer);
        }
    },[alert,clearAlert]);

  return (
    <>
      <div>
        <form onSubmit={handleSubmit}>
            <div className="md:col-span-6 col-span-12">
                <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Número:
                    </label>
                <TextInput
                    name="numContenedorCSM"
                    className="form-control"
                    type="text"
                    onChange={(e)=>setNumContenedorCSM(e.target.value.toUpperCase())}
                    onBlur={(e)=>handleBlur(String(e.target.value.toUpperCase()))}
                    value={numContenedorCSM}
                    maxLength={60}
                    required
                />
                    <span className="text-red-500">{errorMessages.numContenedorCSMErr}</span>
            </div>
            <div className="md:col-span-6 col-span-12">
                <label htmlFor="" className="mb-2 block capitalize text-black">
                        <span className="text-red-500">*</span>Tipo:
                    </label>
                <Select
                    id="idContenedorCSM"
                    className="select-md"
                    name="idContenedorCSM"
                    onChange={(e)=>setIdContenedorCSM(Number(e.target.value))}
                    value={idContenedorCSM}
                >
                    <option value="-1">-Selecciona tipo de contenedor-</option>
                    {contenedores.map((item) => [
                        <option key={item.idContenedor} value={item.idContenedor}>{item.nomContenedor}</option>
                    ])}
                </Select>
                    <span className="text-red-500">{errorMessages.idContenedorCSMErr}</span>
            </div>
            <div className="md:col-span-6 col-span-12 pt-3">
            Nota: Los campos señalados con el <span className="text-red-500">*</span> son obligatorios.
            </div>
            <Modal.Footer className="p-0 pt-6">
            <Button color={"primary"} className="bg-primary" type="submit">
                {contenedorSeguroMerToEdit ? 'Actualizar' : 'Agregar'}
            </Button>
            <Button color="error" onClick={onClose}>
                Cancelar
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
export default FormContenedorSeguroMer;