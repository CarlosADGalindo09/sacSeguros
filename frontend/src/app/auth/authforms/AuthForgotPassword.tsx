"use client";
import { Alert, Button, Label, TextInput } from "flowbite-react";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { useForgotPassStore } from "../context/forgotPassIndex";
import { Icon } from "@iconify/react/dist/iconify.js";
import { redirect } from "next/navigation";
import LoadingModal from "@/app/components/modal-loading/modal-loading";

interface ErrorMessage {
    emailPassErr: string;
}

const errorMessage: ErrorMessage = {
    emailPassErr: "",
};

const AuthForgotPassword = () => {
  const [emailPass,setEmailPass]=useState('')
  const {forgotPassword,alert,clearAlert,loading}=useForgotPassStore()
  const [errorMessages, setErrorMessages] = useState(errorMessage)

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    const error: ErrorMessage = {
        emailPassErr: "",
    };

    if(!emailPass.trim()){
      error.emailPassErr = "Campo obligatorio";
      setErrorMessages(error);
    }else{

      const error: ErrorMessage = {
        emailPassErr: "",
      };

      setErrorMessages(error);

      await forgotPassword(emailPass);

      setEmailPass('')
      
    }
  }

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
      <form className="mt-6"  onSubmit={handleSubmit}>
        <div className="mb-4">
          <div className="mb-2 block">
            <Label htmlFor="emadd" value="Correo electrónico" />
          </div>
          <TextInput
            type="email"
            sizing="md"
            className="form-control"
            onChange={(e)=>setEmailPass(e.target.value)}
            value={emailPass}
            name="emailPass"
          />
          
          <span className="text-red-500">{errorMessages.emailPassErr}</span>
        </div>
        <Button color={"primary"} type="submit" className=" w-full">
          Enviar email
        </Button>
       
      </form>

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

      {/* MODAL LOADING */}
      <LoadingModal loading={loading} />
    </>
  );
};

export default AuthForgotPassword;
