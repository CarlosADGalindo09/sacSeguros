//PUPPETEER ES UN MODULO ESM QUE JEST NO PUEDE CARGAR Y LAS PRUEBAS DE ACCESO NO GENERAN PDF
export const launch = async () => {
  throw new Error('La generación de PDF no está disponible en las pruebas');
};
export default { launch };
