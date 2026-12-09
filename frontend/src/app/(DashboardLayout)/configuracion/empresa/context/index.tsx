import  { create } from 'zustand';
import { tipoDataEmpresa} from '../type/type-empresa';
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';
import { tipoDataCodigoPostal } from '@/app/(DashboardLayout)/types/codigo-postal/type-codigo-postal';
import { useHomeStore } from '@/app/(DashboardLayout)/home/context';
import { getErrorMessage } from '@/lib/http';

// DEFINIMOS EL TIPO DE CONTEXTO
export type EmpresaStore = {
    empresas: tipoDataEmpresa;
    getEmpresa:() => Promise<void>;
    updateEmpresa:(id:number,formEmpresa: Omit<tipoDataEmpresa,'acciones'>) => Promise<boolean>;

    //EXTRAS    
    getCodigosPostal:()=> Promise<void>;
    codigosPostal:tipoDataCodigoPostal[];
};


//CREAMOS EL STORE CON ZUSTAND
export const useEmpresaStore=create<EmpresaStore>((set,get)=>({
    empresas:[],
    getEmpresa:async()=>{
        useHomeStore.setState({
                    loading:true,
                });

        try {
            const response = await axios.get<tipoDataEmpresa>(`${host.secret}/empresa`,{withCredentials:true});
            
            set({
                empresas:response.data,
            });

            useHomeStore.setState({
                loading:false,
            });
        } catch (error:any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
                }
            });
        }
    },
    updateEmpresa: async(id,formEmpresa)=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const updateEmpresa={
                razonSocialE:formEmpresa.razonSocialE?.trim(),
                rfcE:formEmpresa.rfcE?.trim(),
                codigoPostalE:formEmpresa.codigoPostalE?.trim(),
                estadoE:formEmpresa.estadoE?.trim(),
                municipioE:formEmpresa.municipioE?.trim(),
                coloniaE:formEmpresa.coloniaE?.trim(),
                calleE:formEmpresa.calleE?.trim(),
                numeroExtE:formEmpresa.numeroExtE?.trim(),
                numeroIntE:formEmpresa.numeroIntE?.trim(),
                costoContenedorSecoSafeSacE:formEmpresa.costoContenedorSecoSafeSacE,
                costoContenedorRefrigeradoSafeSacE:formEmpresa.costoContenedorRefrigeradoSafeSacE,
                costoContenedorIsotanqueSafeSacE:formEmpresa.costoContenedorIsotanqueSafeSacE,
                costoMinimoCargaSafeSacE:formEmpresa.costoMinimoCargaSafeSacE,
                cuotaIvaE:formEmpresa.cuotaIvaE,
                serieE:formEmpresa.serieE,
                porcentajeComisionComisionistaE:formEmpresa.porcentajeComisionComisionistaE,
                cuotaCuotaMinimaE:Number(formEmpresa.cuotaCuotaMinimaE ?? 0),
                diasSinAsegurarE:formEmpresa.diasSinAsegurarE,
                costoMonitoreoSatelitalE:Number(formEmpresa.costoMonitoreoSatelitalE ?? 0),
            };

            const response = await axios.patch<tipoDataEmpresa>(`${host.secret}/empresa/${id}`,updateEmpresa,{withCredentials:true});
            
            useHomeStore.setState({
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            });

            await get().getEmpresa();

            //LOS COSTOS DE LA EMPRESA SE USAN EN SEGUROS DESDE EL CATALOGO EN CACHE; SE ACTUALIZA SIN ESPERAR LA VIGENCIA
            await useHomeStore.getState().getEmpresa();

            return false;
        } catch (error:any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
                }
            });

            return true;
        }
    },

    //EXTRAS
    getCodigosPostal:async()=>{
        useHomeStore.setState({
            loading:true,
        });

        try {
            const response = await axios.get<tipoDataCodigoPostal[]>(`${host.secret}/codigo-postal`,{withCredentials:true});

            set({
                codigosPostal:response.data,
            });

            useHomeStore.setState({
                loading:false,
            });
        } catch (error:any) {
            useHomeStore.setState({
                loading:false,
                alert:{
                    icon:'ic:baseline-cancel',
                    type:'failure',
                    message:getErrorMessage(error)
                }
            });
        }
    },
    codigosPostal:[],
}))