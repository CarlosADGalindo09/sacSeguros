'use client';
import { Alert, Button, Checkbox, Label, TextInput } from "flowbite-react";
import Link from "next/link";
import React,{useEffect, useState} from "react";
import { postAxios, getAxios,patchAxios,deleteAxios } from "@/app/api/globalFetcher";
import { Icon } from "@iconify/react/dist/iconify.js";
import { redirect } from "next/navigation";
import { useSessionStore } from "../context"; 
import { host } from '@/app/(DashboardLayout)/host.constants';


const AuthLogin = () => {
  const [error, setError] = useState("");
  /* const [user, setUser] = useState(""); */
  const [isLoading, setIsLoading] = useState(false);
  /* const router=useRouter(); */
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

  const handleSubmit = async (e : { preventDefault: () => void })=>{
    e.preventDefault();
    setIsLoading(true);
    const response = await postAxios(`${host.secret}/auth/login`,credenciales);
    if (response=="error") {
      // Handle successful sign-in
      setError(response);
      setIsLoading(false);
    }else{
      /* setUser(JSON.stringify(response)); */
      login(JSON.stringify(response));
      redirect('/');
    }
  }

  /* useEffect(()=>{
    localStorage.setItem('user',user);
  },[user]) */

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
      <form onSubmit={handleSubmit} className="mt-6" method="post">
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
      </form>
    </>
  );
};

export default AuthLogin;
