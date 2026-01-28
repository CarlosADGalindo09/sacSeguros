import  { create } from 'zustand';
import {tipoDataSeguro} from '../../seguros/type/type-seguro'
import axios from 'axios';
import { host } from '@/app/(DashboardLayout)/host.constants';

interface Alert {
    icon:string;
    type: 'success' | 'failure' | 'info';
    message:string;
}

// DEFINIMOS EL TIPO DE CONTEXTO
export type SeguroStore = {
    seguros: tipoDataSeguro[];
    loading: boolean;
    error:string | null;
    alert:Alert | null;
    getSeguro:() => Promise<void>;
    updateSeguro:(id:number,formSeguro: Omit<tipoDataSeguro,'acciones'>) => Promise<void>;
    clearAlert: ()=>void;
    //TABLAS DE SOLICITUDES

    //EXTRAS

};


//CREAMOS EL STORE CON ZUSTAND
export const useSeguroStore=create<SeguroStore>((set)=>({
    seguros:[],
    loading:false,
    error:null,
    alert:null,
    getSeguro:async()=>{
        set({loading:true,error:null});
        try {
            const response = await axios.get<tipoDataSeguro[]>(`${host.secret}/api/seguros`,{withCredentials:true});
            set({
                seguros:response.data,
                loading:false
            });
        } catch (error:any) {
            set({error:'Error al obtener registros',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    updateSeguro: async(id,formSeguro)=>{
        set({loading:true,error:null});
        try {
            const updateSeguro={
                idBeneficiarioSeg:formSeguro.idBeneficiarioSeg,
                nomBeneficiarioDosSeg:formSeguro.nomBeneficiarioDosSeg,
                numGuiaSeg:formSeguro.numGuiaSeg,
                remolqueFullSeg:formSeguro.remolqueFullSeg,
                aseguraContenedorSeg:formSeguro.aseguraContenedorSeg,
                fechaCoberturaSeg:formSeguro.fechaCoberturaSeg,
                horaCoberturaSeg:formSeguro.horaCoberturaSeg,
                nomLineaTransporteSeg:formSeguro.nomLineaTransporteSeg,
                idLineaTransporteSeg:formSeguro.idLineaTransporteSeg,
                idVehiculoSeg:formSeguro.idVehiculoSeg,
                placasSeg:formSeguro.placasSeg,
                marcaSeg:formSeguro.marcaSeg,
                serieSeg:formSeguro.serieSeg,
                colorSeg:formSeguro.colorSeg,
                modeloSeg:formSeguro.modeloSeg,
                motorSeg:formSeguro.motorSeg,
                nomChoferSeg:formSeguro.nomChoferSeg,
                idTransporteSeg:formSeguro.idTransporteSeg,
                idEmbarqueSeg:formSeguro.idEmbarqueSeg,
                tieneGpsSeg:formSeguro.tieneGpsSeg,
                idTrasladoSeg:formSeguro.idTrasladoSeg,
                idPaisOrigenSeg:formSeguro.idPaisOrigenSeg,
                referenciaSeg:formSeguro.referenciaSeg,
                idPaisOrigenCoberturaSeg:formSeguro.idPaisOrigenCoberturaSeg,
                idPaisDestinoCoberturaSeg:formSeguro.idPaisDestinoCoberturaSeg,
                idEstadoOrigenCoberturaSeg:formSeguro.idEstadoOrigenCoberturaSeg,
                idEstadoDestinoCoberturaSeg:formSeguro.idEstadoDestinoCoberturaSeg,
                idMunicipioOrigenCoberturaSeg:formSeguro.idMunicipioOrigenCoberturaSeg,
                idMunicipioDestinoCoberturaSeg:formSeguro.idMunicipioDestinoCoberturaSeg,
                mercanciaSeg:formSeguro.mercanciaSeg,
                idMercanciaSeg:formSeguro.idMercanciaSeg,
                idEmpaqueSeg:formSeguro.idEmpaqueSeg,
                fechaLlegadaSeg:formSeguro.fechaLlegadaSeg,
                idMonedaSeg:formSeguro.idMonedaSeg,
                costoEmbarqueSeg:formSeguro.costoEmbarqueSeg,
                estadoEmbarqueSeg:formSeguro.estadoEmbarqueSeg,
                seguroContratadoSeg:formSeguro.seguroContratadoSeg,
                observacionSeg:formSeguro.observacionSeg,
                idClienteSeg:formSeguro.idClienteSeg,
                idDomicilioClienteSeg:formSeguro.idDomicilioClienteSeg,
            };
            const response = await axios.patch<tipoDataSeguro>(`${host.secret}/api/seguros/${id}`,updateSeguro,{withCredentials:true});
            set((state)=>({
                seguros:state.seguros.map((seguro)=>(seguro.idSeguro===id ? response.data:seguro)),
                loading:false,
                alert:{icon:'solar:verified-check-bold',type:'success',message:'Registro actualizado con exito!'}
            }));
        } catch (error:any) {
            set({error:'Error al actualizar el registro',loading:false,
                alert:{icon:'ic:baseline-cancel',type:'failure',message:error.response.data.message}});
        }
    },
    clearAlert:()=>set({alert:null}),
    //TABLAS DE SOLICITUDES
    //EXTRAS
}))