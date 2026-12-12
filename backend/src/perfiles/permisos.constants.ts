//CATALOGO DE MODULOS DEL SISTEMA. LA CLAVE ES LA RUTA DEL FRONTEND Y ES LO QUE SE GUARDA EN permisosPerfil
export interface ModuloSistema {
  clave: string;
  nombre: string;
  grupo: string;
}

export const MODULOS_SISTEMA: ModuloSistema[] = [
  { clave: '/dashboards', nombre: 'Dashboard', grupo: 'General' },
  { clave: '/seguros', nombre: 'Seguros', grupo: 'General' },
  { clave: '/facturas', nombre: 'Facturas', grupo: 'General' },
  { clave: '/cotizaciones', nombre: 'Cotizaciones', grupo: 'General' },

  {
    clave: '/reportes/rep-cuentas-cobrar',
    nombre: 'Cuentas por cobrar',
    grupo: 'Reportes',
  },
  {
    clave: '/reportes/rep-clientes-facturas',
    nombre: 'Reporte de clientes',
    grupo: 'Reportes',
  },
  {
    clave: '/reportes/rep-facturacion-anual',
    nombre: 'Facturación anual',
    grupo: 'Reportes',
  },
  {
    clave: '/reportes/rep-comisiones-pagar',
    nombre: 'Comisiones a pagar',
    grupo: 'Reportes',
  },
  {
    clave: '/reportes/rep-comisiones-pagadas',
    nombre: 'Comisiones pagadas',
    grupo: 'Reportes',
  },

  {
    clave: '/catalogos/cliente-base',
    nombre: 'Clientes base',
    grupo: 'Catálogos',
  },
  { clave: '/catalogos/clientes', nombre: 'Clientes', grupo: 'Catálogos' },
  {
    clave: '/catalogos/distribuidores',
    nombre: 'Distribuidores',
    grupo: 'Catálogos',
  },
  {
    clave: '/catalogos/comisionistas',
    nombre: 'Comisionistas',
    grupo: 'Catálogos',
  },
  {
    clave: '/catalogos/beneficiarios',
    nombre: 'Beneficiarios',
    grupo: 'Catálogos',
  },
  { clave: '/catalogos/asegurados', nombre: 'Asegurados', grupo: 'Catálogos' },

  {
    clave: '/configuracion/linea-transporte',
    nombre: 'Linea de transporte',
    grupo: 'Configuración',
  },
  {
    clave: '/configuracion/transportistas',
    nombre: 'Transportistas',
    grupo: 'Configuración',
  },
  {
    clave: '/configuracion/vehiculos',
    nombre: 'Vehículos',
    grupo: 'Configuración',
  },
  {
    clave: '/configuracion/traslados',
    nombre: 'Traslados',
    grupo: 'Configuración',
  },
  {
    clave: '/configuracion/empaques',
    nombre: 'Empaques',
    grupo: 'Configuración',
  },
  {
    clave: '/configuracion/home-img',
    nombre: 'Home imagenes',
    grupo: 'Configuración',
  },
  {
    clave: '/configuracion/home-pdf',
    nombre: 'Home Pdf',
    grupo: 'Configuración',
  },
  {
    clave: '/configuracion/usuarios',
    nombre: 'Usuarios',
    grupo: 'Configuración',
  },
  { clave: '/configuracion/roles', nombre: 'Roles', grupo: 'Configuración' },
  {
    clave: '/configuracion/bitacora',
    nombre: 'Bitacora',
    grupo: 'Configuración',
  },
  {
    clave: '/configuracion/empresa',
    nombre: 'Empresa',
    grupo: 'Configuración',
  },
];

export const CLAVES_MODULOS = MODULOS_SISTEMA.map((modulo) => modulo.clave);

//PERFILES BASE DEL SISTEMA. NO SE PUEDEN ELIMINAR NI RENOMBRAR
export const PERFIL_ADMINISTRADOR = 1;
export const PERFIL_PERSONAL_SAC = 2;
export const PERFIL_PERSONAL_CLIENTE = 3;

//PERFIL 4 (SUPER ADMINISTRADOR) QUE SE ELIMINO; SUS USUARIOS PASAN AL PERFIL ADMINISTRADOR
export const PERFIL_SUPER_ADMINISTRADOR_LEGACY = 4;

//PERMISOS INICIALES (EQUIVALEN AL MENU QUE ANTES ESTABA FIJO EN EL SIDEBAR)
export const PERFILES_SISTEMA: {
  idPerfil: number;
  nomPerfil: string;
  descripcionPerfil: string;
  permisosPerfil: string[];
}[] = [
  {
    idPerfil: PERFIL_ADMINISTRADOR,
    nomPerfil: 'ADMINISTRADOR',
    descripcionPerfil: 'Acceso total al sistema',
    permisosPerfil: [...CLAVES_MODULOS],
  },
  {
    idPerfil: PERFIL_PERSONAL_SAC,
    nomPerfil: 'PERSONAL SAC',
    descripcionPerfil: 'Personal interno de SAC',
    permisosPerfil: [
      '/seguros',
      '/cotizaciones',
      '/catalogos/cliente-base',
      '/catalogos/clientes',
      '/catalogos/beneficiarios',
      '/catalogos/asegurados',
      '/configuracion/linea-transporte',
      '/configuracion/transportistas',
      '/configuracion/vehiculos',
      '/configuracion/traslados',
      '/configuracion/empaques',
      '/configuracion/usuarios',
    ],
  },
  {
    idPerfil: PERFIL_PERSONAL_CLIENTE,
    nomPerfil: 'PERSONAL DEL CLIENTE',
    descripcionPerfil:
      'Usuarios del cliente, solo ven la información de su cliente',
    permisosPerfil: [
      '/seguros',
      '/facturas',
      '/catalogos/clientes',
      '/catalogos/beneficiarios',
    ],
  },
];
