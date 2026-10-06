'use client';
import { Alert, Button, Checkbox, Label, TextInput } from "flowbite-react";
import Link from "next/link";
import React,{useEffect, useState} from "react";
import { postAxios, getAxios,patchAxios,deleteAxios } from "@/app/api/globalFetcher";
import { Icon } from "@iconify/react/dist/iconify.js";
//import { redirect } from "next/navigation";
import { useRouter } from "next/navigation";
import { useSessionStore } from "../context"; 
import { host } from '@/app/(DashboardLayout)/host.constants';

const AuthLogin = () => {
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const router = useRouter();
  const {login}=useSessionStore();

  const [credenciales,setCredenciales]=useState({
    correoU:'',
    passwordU:'' 
  })

  const handleChange = (e : any)=>{
    setCredenciales({
      ...credenciales,
      [e.target.name]:e.target.value
    })
  }

  const handleSubmit = async (
    e : { preventDefault: () => void }
  ) => {

    e.preventDefault();

    setIsLoading(true);
    setError("");

    try {

      const response = await postAxios(
        `${host.secret}/auth/login`,
        credenciales
      );

      if (response === "error") {

        setError(
          "Correo o contraseña incorrectos"
        );

        setIsLoading(false);

        return;
      }
      
      login(response);

      router.push("/");

    } catch (error) {

      setError(
        "Correo o contraseña incorrectos"
      );

    } 
  };

  return (
    <>
      {error ? (
        <div className="mt-4">
          <Alert
            color={"lighterror"}
            icon={() => (
              <Icon
                icon="solar:info-circle-outline"
                className="me-3"
                height={20}
              />
            )}
          >
            Correo o contraseña incorrectos
          </Alert>
        </div>
      ) : (
        ""
      )}
      {/* <form onSubmit={handleSubmit} className="mt-6" method="post">
        <div className="mb-4">
          <div className="mb-2 block">
            <Label htmlFor="Username" value="Correo electrónico" />
          </div>
          <TextInput
            id="correoU"
            name="correoU"
            type="text"
            sizing="md"
            className="form-control"
            value={credenciales.correoU}
            onChange={handleChange}
          />
        </div>
        <div className="mb-4">
          <div className="mb-2 block">
            <Label htmlFor="userpwd" value="Contraseña" />
          </div>
          <TextInput
            id="passwordU"
            name="passwordU"
            type="password"
            sizing="md"
            className="form-control"
            value={credenciales.passwordU}
            onChange={handleChange}
          />
        </div>
        <div className="flex justify-between my-5">
          <div className="flex items-center gap-2">
            <Checkbox id="accept" className="checkbox" />
            <Label
              htmlFor="accept"
              className="opacity-90 font-normal cursor-pointer"
            >
              Recordarme
            </Label>
          </div>
          <Link href={"/auth/forgot-password"} className="text-primary text-sm font-medium">
            Olvidaste la contraseña?
          </Link>
        </div>
        <Button color={"primary"} type="submit" className="w-full" disabled={isLoading} 
        style={{cursor: isLoading ? 'not-allowed' : 'pointer'}}>
          {isLoading ? (
            <span>
               Accediendo...
            </span>
          ) : (
            'Iniciar sesión'
          )}
        </Button> 
      </form> */}
      <form onSubmit={handleSubmit} className="mt-8 space-y-5" method="post">

        {/* Correo */}
        <div>
          <div className="mb-2 block">
            <Label
              htmlFor="correoU"
              value="Correo electrónico"
              className="font-medium"
            />
          </div>

          <TextInput
            id="correoU"
            name="correoU"
            type="email"
            sizing="lg"
            className="form-control"
            placeholder="nombre@empresa.com"
            value={credenciales.correoU}
            onChange={handleChange}
          />
        </div>

        {/* Contraseña */}
        <div>
          <div className="mb-2 block">
            <Label
              htmlFor="passwordU"
              value="Contraseña"
              className="font-medium"
            />
          </div>

          <TextInput
            id="passwordU"
            name="passwordU"
            type="password"
            sizing="lg"
            className="form-control"
            placeholder="Ingresa tu contraseña"
            value={credenciales.passwordU}
            onChange={handleChange}
          />
        </div>

        {/* Opciones */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2">
            <Checkbox
              id="accept"
              className="checkbox"
            />

            <Label
              htmlFor="accept"
              className="cursor-pointer text-sm text-gray-600 dark:text-gray-300"
            >
              Recordarme
            </Label>
          </div>

          <Link
            href="/auth/forgot-password"
            className="text-sm font-medium text-[#005897] hover:text-[#f47224] transition-colors"
          >
            ¿Olvidaste tu contraseña?
          </Link>
        </div>

        {/* Botón */}
        <Button
          color="primary"
          type="submit"
          disabled={isLoading}
          className="
            w-full
            h-12
            rounded-xl
            font-semibold
            shadow-md
            transition-all
            duration-200
            hover:shadow-lg
            disabled:opacity-70
          "
          style={{
            cursor: isLoading ? "not-allowed" : "pointer"
          }}
        >
          {isLoading ? (
            <div className="flex items-center justify-center gap-2">
              <svg
                className="w-4 h-4 animate-spin"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  opacity="0.25"
                />
                <path
                  d="M22 12a10 10 0 00-10-10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
              </svg>

              <span>Accediendo...</span>
            </div>
          ) : (
            "Iniciar sesión"
          )}
        </Button>

      </form>
    </>
  );
};

export default AuthLogin;
