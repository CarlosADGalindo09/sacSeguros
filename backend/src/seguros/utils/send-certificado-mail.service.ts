import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { Resend } from 'resend';
import * as fs from 'fs';
import * as path from 'path';
import { Seguros } from '../entities/seguros.entity';

@Injectable()
export class SendMailService {
  private resend: Resend;

  constructor() {
    this.resend = new Resend(process.env.RESEND_API_KEY)
  }

  async sendPdfMail(
    email: string[],
    pdfBuffer: Buffer,
    filename: string,
    seguro: Seguros,
  ) {

    let certificadoEnviar:any,nameFile:string='TYC PARA LA POLIZA.pdf'

    //OBTENER SUMA ASEGURADA EN USD
    let sumaAseguradaUsd = Number(seguro.costoMercanciaMxnSeg)/Number(seguro.tipoCambioMxnSeg)

    //OBTENEMOS EL CERTIFICADO A ENVIAR DEPENDIENDO DE LAS CARACTERISTICAS DEL SEGURO
    //CONTENEDOR
    if(seguro.idTipoSolicitudSeg===18018){
        certificadoEnviar = fs.readFileSync(
            path.join(process.cwd(), 'public', 'files', 'DO-SL-RC-28-1_tyc_hdi.pdf')
        );
        nameFile='DO-SL-RC-28-1 TYC HDI CONTENEDOR CF.pdf';
    //PLANTAS VIVAS
    } else if(seguro.idTipoSolicitudSeg===17980 && seguro.idComoditySeg===1653){
        certificadoEnviar = fs.readFileSync(
            path.join(process.cwd(), 'public', 'files', 'DO-SL-RC-03_tyc_chubb.pdf')
        );
        nameFile='DO-SL-RC-03 TYC CHUBB CARGA CF';
    //CARGA ESTANDAR
    } else if(seguro.idTipoSolicitudSeg===17980 && seguro.idComoditySeg!==1653){
        certificadoEnviar = fs.readFileSync(
            path.join(process.cwd(), 'public', 'files', 'DO-SL-RC-18-1_tyc_aig_carga.pdf')
        );
        nameFile='DO-SL-RC-18-1 TYC AIG CARGA SF.pdf';
    //DEDUCIBLE 0 AIG
    }/*  else if(seguro.idTipoSolicitudSeg===18013 && ((seguro.idPaisOrigenCoberturaSeg!==92 && seguro.idPaisDestinoCoberturaSeg!==92) || (sumaAseguradaUsd>=))){
        certificadoEnviar = fs.readFileSync(
            path.join(process.cwd(), 'public', 'files', 'DO-SL-RC-36-1_tyc_aig_sf.pdf')
        );
        nameFile='DO-SL-RC-36-1 TYC AIG CARGA 0% SF.pdf';
    //DEDUCIBLE 0 AXA
    } else if(seguro.idTipoSolicitudSeg===18013 && seguro.idCo){
        certificadoEnviar = fs.readFileSync(
            path.join(process.cwd(), 'public', 'files', 'DO-SL-RC-40_tyc_axa.pdf')
        );
        nameFile='DO-SL-RC-40 TYC AXA CARGA 0% CF.pdf';
    } */

    
    //LOGO SAC
    const logoSac = process.env.HOST_BACKEND_IMG_EMAIL+'/public/images/logoSac.png'

    let htmlTemplate
    if(seguro.idTipoSolicitudSeg==18018){
            
        htmlTemplate=`
            <!DOCTYPE html>

          <html lang="es">

          <head>

              <meta charset="UTF-8">

              <meta http-equiv="X-UA-Compatible" content="IE=edge">

              <meta name="viewport" content="width=device-width, initial-scale=1.0">



              <title>Certificado bajo cobertura</title>



              <style type="text/css">

                  body {
                      text-align: left;

                      margin: 0 !important;

                      padding: 0 !important;

                      width: 100% !important;

                      background-color: #f4f6f8;

                      font-family: Arial, Helvetica, sans-serif;

                      -webkit-text-size-adjust: 100%;

                      -ms-text-size-adjust: 100%;

                  }



                  table {

                      border-spacing: 0;

                      border-collapse: collapse;

                  }



                  img {

                      border: 0;

                      outline: none;

                      text-decoration: none;

                      -ms-interpolation-mode: bicubic;

                  }



                  a {

                      text-decoration: none;

                  }



                  .container {

                      width: 680px;

                      max-width: 680px;

                  }



                  .content {

                      padding: 35px 40px;

                  }



                  .section-title {
                      text-align: center;

                      font-size: 20px;

                      line-height: 28px;

                      font-weight: bold;

                      color: #005897;

                      margin: 0;

                  }



                  .subsection-title {
                      text-align: center;

                      font-size: 16px;

                      line-height: 24px;

                      font-weight: bold;

                      color: #005897;

                      margin: 0;

                  }



                  .text {

                      font-size: 14px;

                      line-height: 23px;

                      color: #333333;

                      margin: 0;

                  }



                  .bullet {

                      font-size: 14px;

                      line-height: 23px;

                      color: #333333;

                  }



                  .important {

                      background-color: #fff8e8;

                      border-left: 5px solid #f6a91a;

                  }



                  .blue-box {

                      background-color: #f1f7fb;

                      border-left: 5px solid #005897;

                  }



                  @media only screen and (max-width: 700px) {

                      .container {

                          width: 100% !important;

                          max-width: 100% !important;

                      }



                      .content {

                          padding: 25px 20px !important;

                      }



                      .mobile-padding {

                          padding-left: 20px !important;

                          padding-right: 20px !important;

                      }



                      .mobile-title {

                          font-size: 18px !important;

                          line-height: 25px !important;

                      }

                  }

              </style>

          </head>



          <body style="margin:0; padding:0; background-color:#f4f6f8;">



              <!-- CONTENEDOR PRINCIPAL -->

              <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="width:100%; background-color:#f4f6f8;">

                  <tr>

                      <td align="center" style="padding:25px 10px;">



                          <!-- CONTENEDOR DEL CORREO -->

                          <table class="container" width="680" cellpadding="0" cellspacing="0" border="0" role="presentation" style="width:680px; max-width:680px; background-color:#ffffff;">



                              <!-- ===================================================== -->

                              <!-- LOGO -->

                              <!-- ===================================================== -->

                              <tr>

                                  <td align="center" style="padding:10px 0;">

                                    <img
                                        src=${logoSac}
                                        width="220"
                                        alt="SAC Risk Solutions"
                                        style="display:block; width:220px; max-width:100%; height:auto; border:0;"
                                    >

                                  </td>

                              </tr>



                              <!-- ===================================================== -->

                              <!-- ENCABEZADO -->

                              <!-- ===================================================== -->

                              <tr>

                                  <td align="center" style="background-color:transparent; padding:0 40px;">

                                      <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="width:100%; background-color:#005897;"><tr><td style="padding:25px 20px;">


                                      <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation">

                                          <tr>

                                              <td align="center" style="padding:10px 10px;">

                                                  <p class="mobile-title" style="margin:0; text-align:center; font-family:Arial, Helvetica, sans-serif; font-size:22px; line-height:18px; font-weight:bold; color:#ffffff;">

                                                      ¡Su contenedor ya se encuentra bajo cobertura!

                                                  </p>

                                              </td>

                                          </tr>

                                      </table>

                                      </td></tr></table>

                                  </td>

                              </tr>



                              <!-- ===================================================== -->

                              <!-- CONTENIDO -->

                              <!-- ===================================================== -->

                              <tr>

                                  <td class="content" style="padding:35px 40px;">



                                      <!-- INTRODUCCIÓN -->

                                      <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation">

                                          <tr>

                                              <td>

                                                  <p class="text" style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      En adjunto encontrará su certificado, junto con los Términos y Condiciones de la Póliza de Transporte de carga (Contenedores Marítimos) a los que se encuentra sujeto

                                                  </p>

                                              </td>

                                          </tr>



                                          <tr>

                                              <td style="height:15px; line-height:15px; font-size:1px;">

                                                  &nbsp;

                                              </td>

                                          </tr>



                                          <tr>

                                              <td>

                                                  <p class="text" style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      En dichos Términos y Condiciones se encuentra toda la información a la que está sujeto cada uno de los asegurados mediante la emisión de un certificado, información que tanto el beneficiario como el contratante deben tener al alcance y conocer. Entre algunos puntos relevantes encontrará las cláusulas, coberturas, exclusiones, límites y sublímites de responsabilidad en cuanto suma asegurada, los orígenes y destinos permitidos, lineamientos, Garantías de seguridad (Medidas de Seguridad Obligatorias) a las que deben de estar sujetas todos y cada uno de los embarques asegurados para que cuenten con cobertura; entre otros datos también muy importantes, por lo cual es de vital importancia que el Solicitante y el Beneficiario los lean.

                                                  </p>

                                              </td>

                                          </tr>

                                      </table>



                                      <!-- ESPACIADOR -->

                                      <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation">

                                          <tr>

                                              <td style="height:30px; line-height:30px; font-size:1px;">

                                                  &nbsp;

                                              </td>

                                          </tr>

                                      </table>



                                      <!-- ================================================= -->

                                      <!-- INTERÉS ASEGURABLE -->

                                      <!-- ================================================= -->

                                      <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation">

                                          <tr>

                                              <td style="border-left:5px solid #005897; background-color:#f1f7fb; padding:20px 20px;">



                                                  <p class="section-title" style="margin:0 0 15px 0; font-family:Arial, Helvetica, sans-serif; font-size:20px; line-height:28px; font-weight:bold; color:#005897;">

                                                      INTERÉS ASEGURABLE

                                                  </p>



                                                  <p class="text" style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      La única figura que tiene la facultad para ser acreedor a indemnización derivada del reclamo de un siniestro, en caso de que este se dictamine como PROCEDENTE posterior a su previo análisis, es única y exclusivamente el Beneficiario designado en cada Certificado de Aseguramiento, quien primeramente deberá demostrar documentalmente la propiedad de los bienes asegurados.

                                                  </p>



                                                  <p style="text-align: justify; margin:15px 0 0 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      En caso de que el nombre del beneficiario indicado en el certificado esté incorrecto o NO sea la misma persona física o moral que acredite el interés asegurable en mención, será motivo de exclusión de cobertura.

                                                  </p>



                                                  <p style="text-align: justify; margin:15px 0 0 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      Los embarques pueden ser en cualquier país del mundo (a excepción de los países OFAC), en donde SAC Risk Solutions al ser el tomador de la póliza pueda justificar el interés asegurable Mexicano.

                                                  </p>



                                              </td>

                                          </tr>

                                      </table>



                                      <!-- ESPACIADOR -->

                                      <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation">

                                          <tr>

                                              <td style="height:30px; line-height:30px; font-size:1px;">&nbsp;</td>

                                          </tr>

                                      </table>



                                      <!-- ================================================= -->

                                      <!-- GARANTÍAS DE COBERTURA -->

                                      <!-- ================================================= -->

                                      <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation">

                                          <tr>

                                              <td>



                                                  <p class="section-title" style="margin:0; font-family:Arial, Helvetica, sans-serif; font-size:20px; line-height:28px; font-weight:bold; color:#005897;">

                                                      GARANTÍAS DE COBERTURA

                                                  </p>



                                                  <p class="section-title" style="margin:6px 0; font-family:Arial, Helvetica, sans-serif; font-size:15px; line-height:22px; font-weight:bold; color:#f6a91a;">

                                                      (MEDIDAS DE SEGURIDAD OBLIGATORIAS)

                                                  </p>



                                                  <p class="text" style="; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      <strong>APLICAN PARA VIAJES, REDONDOS Y SENCILLOS</strong>

                                                  </p>



                                                  <p style="text-align: justify; margin:15px 0 20px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      Es condición indispensable para la presente cobertura que se deberá cumplir con las siguientes medidas de prevención con el objeto de evitar o minimizar las posibles pérdidas y/o daños en su carga y está de acuerdo en que se duplica el deducible por parte de la presente en el momento en que el asegurado o a quien quiera que éste contrate falte a cualquiera de ellas. Se aclara que, en caso de siniestro, si la garantía de cobertura no tiene relación directa con el siniestro, dicha garantía no tendrá efecto

                                                  </p>



                                              </td>

                                          </tr>

                                      </table>



                                      <!-- GARANTÍA 1 -->

                                      <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin-bottom:12px;">

                                          <tr>

                                              <td style="padding:16px 18px; background-color:#f8f9fa; border-left:4px solid #f6a91a;">

                                                  <p class="bullet" style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Para cualquier transporte terrestre, el Solicitante y/o el Beneficiario garantizará el uso de caminos de cuota cuando estén disponibles, no sobrepasar el límite de capacidad de carga y/o dimensiones máximas especificadas para el camión y/o el contenedor (establecidas por la S.C.T. y/o autoridad equivalente en el extranjero).

                                                  </p>

                                              </td>

                                          </tr>

                                      </table>



                                      <!-- GARANTÍA 2 -->

                                      <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin-bottom:12px;">

                                          <tr>

                                              <td style="padding:16px 18px; background-color:#f8f9fa; border-left:4px solid #f6a91a;">

                                                  <p class="bullet" style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • En ninguna circunstancia los vehículos de transporte terrestre se dejarán estacionados en sitios o lugares en los cuales la iluminación sea insuficiente y/o no exista protección policial o privada a menos que se deba a una falla súbita e imprevista del medio de transporte. En cualquier caso, los vehículos no podrán abandonarse por más de seis horas naturales.

                                                  </p>

                                              </td>

                                          </tr>

                                      </table>



                                      <!-- GARANTÍA 3 -->

                                      <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin-bottom:12px;">

                                          <tr>

                                              <td style="padding:16px 18px; background-color:#f8f9fa; border-left:4px solid #f6a91a;">

                                                  <p class="bullet" style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Los conductores deberán utilizar equipos de radiocomunicación y/o teléfonos celulares para mantener contacto constante con la central de rastreo y monitoreo, y aviso inmediato en caso de cualquier contingencia.

                                                  </p>

                                              </td>

                                          </tr>

                                      </table>



                                      <!-- GARANTÍA 4 -->

                                      <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin-bottom:12px;">

                                          <tr>

                                              <td style="padding:16px 18px; background-color:#f8f9fa; border-left:4px solid #f6a91a;">

                                                  <p class="bullet" style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Rutas programadas previas a cada salida. Única y exclusivamente quedarán autorizadas las paradas en ruta de embarques terrestres en los siguientes casos y/o supuestos: En caso de que la ruta empleada en el transporte requiera realizar paradas por reabastecimiento de combustible, necesidades fisiológicas del chofer y/o alimentación, estas paradas deberán ser realizadas después de haber transcurrido los primeros 100 Km. desde el origen del embarque, cualquier otro tipo de parada ajena o no relacionada a la actividad comercial del Solicitante y/o Beneficiario está totalmente prohibida. Las revisiones mecánicas y/o fijado de la carga al contenedor y/o carga inicial de combustible deberán ser realizadas antes de la salida del embarque. En las paradas por reabastecimiento de combustible, necesidades fisiológicas del chofer y/o alimentación permitidas, el camión y sus trailers (cajas) deberán ser estacionados en sitios o lugares con las siguientes características: en los cuales exista iluminación, así como protección policial o privada o en gasolineras con tiendas de conveniencia con espacio para estacionamiento de camiones o destacamentos de la Policía Federal Preventiva (o Policía Federal de Caminos) o casetas de peaje o cobro (hasta un radio máximo de 200 mts. con respecto a éstas) o en paraderos específicamente usados y designados por las autoridades competentes para camiones de Servicio Público Federal. En caso de parada para pernocta (después de haber transcurrido los primeros 100 Km), el camión y sus trailers (cajas) deberán ser estacionados en sitios o lugares cerrados en los cuales exista iluminación, así como protección y vigilancia pública o privada o en gasolineras con tiendas de conveniencia con espacio para estacionamiento de camiones o destacamentos de la Policía Federal Preventiva (o Policía Federal de Caminos) o casetas de peaje o cobro (hasta un radio máximo de 200 mts. con respecto a éstas) o en paraderos específicamente usados y designados por las autoridades competentes para camiones de Servicio Público Federal, permaneciendo estacionado el camión y sus trailers (cajas) por un lapso no mayor a 8 hrs. continuas en dichos lugares.

                                                  </p>

                                              </td>

                                          </tr>

                                      </table>

					
					<!-- GARANTÍA 5 -->

                                      <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin-bottom:12px;">

                                          <tr>

                                              <td style="padding:16px 18px; background-color:#f8f9fa; border-left:4px solid #f6a91a;">

                                                  <p class="bullet" style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Monitoreo satelital [Monitoreo del GPS de la unidad transportadora (tractocamión)]: Puede ser llevado a cabo por el mismo Solicitante y/o Beneficiario o en su defecto por una empresa especializada en este servicio, cualquiera de las mencionadas qué cuente con una Central de Seguridad para Monitoreo con operatividad 24/7 y aplica para todos y cada uno de los embarques qué asegurados y que circulen en modalidad terrestre desde su salida a ruta hasta su destino final, ya sean con unidades transportadoras (tractocamión de arrastre) propias y/o de terceros, sin importar cuales son los bienes asegurados y cuál es el valor los mismos, dichas unidades deberán contar con la instalación de un dispositivo de geoposicionamiento satelital (GPS) operativo y funcional durante todo el trayecto.

                                                  </p>

						<p class="bullet" style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      Este GPS además, debe ser Monitoreado Satelitalmente y de manera activa (constante) con el propósito asegurarse de qué dicho dispositivo esté reportando al menos cada 15 minutos el posicionamiento de latitud y longitud del embarque, con el objetivo de qué en caso de una incidencia (parada o desviación de ruta no programadas o autorizadas, o falta de localización del operador) el monitorista qué está ejecutando dicho monitoreo active un Protocolo de Reacción en el cual se incluya hacer un aviso INMEDIATO a las autoridades correspondientes y en caso de ser un tránsito terrestre mexicano, hacer el reporte ante el 911.

                                                </p>

						<p class="bullet" style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      Así mismo la empresa encargada de esta actividad debe contemplar dentro del Monitoreo Satelital que se lleve a cabo el registro o bitácora del posicionamiento de la unidad sobre la ruta programada. Esta bitácora debe contemplar un listado que enuncie un registro al menos en cada 15 minutos en donde se muestre la hora con minutos y las coordenadas de latitud y longitud la unidad se va posicionando en la ruta. Dicha bitácora debe contener datos completos de la empresa que llevó a cabo el servicio de monitoreo, la fecha y hora en la que comenzó dicho servicio, las placas y el número económico de la unidad transportista que fue objeto del servicio de Monitoreo Satelital.

                                                </p>

                                              </td>

                                          </tr>

                                      </table>


                                      <!-- ================================================= -->

                                      <!-- IMPORTANTE -->

                                      <!-- ================================================= -->

                                      <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin-top:25px;">

                                          <tr>

                                              <td style="background-color:#fff8e8; border-left:5px solid #f6a91a; padding:20px;">



                                                  <p style="margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:18px; line-height:25px; font-weight:bold; color:#005897;">

                                                      IMPORTANTE

                                                  </p>



                                                  <p style="text-align: justify; margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Hay que considerar qué un GPS instalado en un tractocamión qué NO es monitoreado resulta ser un artefacto sin ninguna utilidad.

                                                  </p>



                                                  <p style="text-align: justify; margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • El aviso inmediato a las autoridades es independiente de la denuncia o declaración de la narración de los hechos que se realice ante el Ministerio Público.

                                                  </p>



                                                  <p style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • En caso de reclamo por siniestro, el documento bitácora del monitoreo del gps será requerido como indispensable para poder llevar a cabo el análisis y dictamen por parte del Despacho de Ajustes.

                                                  </p>



                                              </td>

                                          </tr>

                                      </table>



                                      <!-- ================================================= -->

                                      <!-- CLÁUSULA DE CARGAS -->

                                      <!-- ================================================= -->

                                      <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin-top:30px;">

                                          <tr>

                                              <td>



                                                  <p class="section-title" style="margin:0; font-family:Arial, Helvetica, sans-serif; font-size:20px; line-height:28px; font-weight:bold; color:#005897;">

                                                      CLÁUSULA DE CARGAS PROYECTO Y PROYECTOS ESPECIALES

                                                  </p>



                                                  <p style="text-align: justify; margin:15px 0 20px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      Se establece y queda acordado que SAC Risk Solutions S.C. en su carácter de tomador de la presente póliza y con el objetivo de mantener el cuidado y control de la siniestralidad de dicha póliza, podrá incluir dentro de cualquier certificado de aseguramiento y/o cotización para cargas proyecto y proyectos especiales al amparo de la póliza, cualquiera de las siguientes medidas de prevención adicionales (informativas más no limitativas), con carácter de cumplimiento obligatorio:

                                                  </p>



                                                  <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation">

                                                      <tr>

                                                          <td style="padding:8px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:22px; color:#333333;">

                                                              • Monitoreo activo SafeLink Tracking.

                                                          </td>

                                                      </tr>

                                                      <tr>

                                                          <td style="padding:8px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:22px; color:#333333;">

                                                              • Custodia satelital

                                                          </td>

                                                      </tr>

                                                      <tr>

                                                          <td style="padding:8px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:22px; color:#333333;">

                                                              • Transporte en horario diurno (de 6:00 hrs a 22:00hrs)

                                                          </td>

                                                      </tr>

                                                      <tr>

                                                          <td style="padding:8px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:22px; color:#333333;">

                                                              • Transporte en unidades equipadas con paro de motor.

                                                          </td>

                                                      </tr>

                                                      <tr>

                                                          <td style="padding:8px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:22px; color:#333333;">

                                                              • Transporte en unidades equipadas con botón de pánico.

                                                          </td>

                                                      </tr>

                                                      <tr>

                                                          <td style="padding:8px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:22px; color:#333333;">

                                                              • Transporte con custodia armada en unidad blindada independiente al medio transportador.

                                                          </td>

                                                      </tr>

                                                      <tr>

                                                          <td style="text-align: justify; padding:8px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:22px; color:#333333;">

                                                              • Seguimiento de protocolo establecido por SafeLink Tracking, incluyendo la ruta establecida y paradas de pernoctas autorizadas.

                                                          </td>

                                                      </tr>

                                                  </table>



                                                  <p style="margin:20px 0 10px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; font-weight:bold;">

                                                      Asimismo, tendrá la facultad de:

                                                  </p>



                                                  <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation">

                                                      <tr>

                                                          <td style="padding:8px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:22px; color:#333333;">

                                                              • Establecer sublimites menores a los enunciados en la póliza.

                                                          </td>

                                                      </tr>

                                                      <tr>

                                                          <td style="text-align: justify; padding:8px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:22px; color:#333333;">

                                                              • Establecer exclusiones adicionales a las especificadas en la póliza, o en su caso eliminar coberturas otorgadas en la misma.

                                                          </td>

                                                      </tr>

                                                      <tr>

                                                          <td style="text-align: justify; padding:8px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:22px; color:#333333;">

                                                              • Incluir la siguiente cláusula de siniestralidad: "Desde la ocurrencia del primer evento de pérdida y/o daño indemnizable, la cuota, deducibles, coberturas, exclusión y cualquier otro término y condición otorgado, será objeto de revisión y ajuste por para de la compañía aseguradora, inclusive reservándose el derecho de cesar la emisión de futuros certificados y/o pólizas".

                                                          </td>

                                                      </tr>

                                                      <tr>

                                                          <td style="text-align: justify; padding:8px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:22px; color:#333333;">

                                                              • Requerir al contratante y/o solicitante de aseguramiento, cualquier otro lineamiento y/o medida adicional, que tenga como objetivo controlar, reducir y/o mitigar la exposición a riesgo de la póliza de SAC Risk Solutions S.C. durante la emisión de certificados.

                                                          </td>

                                                      </tr>

                                                  </table>



                                              </td>

                                          </tr>

                                      </table>



                                      <!-- ================================================= -->

                                      <!-- PROTECCIÓN ADICIONAL -->

                                      <!-- ================================================= -->

                                      <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin-top:30px;">

                                          <tr>

                                              <td style="border-top:3px solid #f6a91a; padding-top:20px;">



                                                  <p class="section-title" style="margin:0 0 20px 0; font-family:Arial, Helvetica, sans-serif; font-size:20px; line-height:28px; font-weight:bold; color:#005897;">

                                                      PROTECCIÓN ADICIONAL

                                                  </p>



                                                  <!-- VARIACIONES -->

                                                  <p class="subsection-title" style="margin:0 0 10px 0; font-family:Arial, Helvetica, sans-serif; font-size:16px; line-height:24px; font-weight:bold; color:#005897;">

                                                      Variaciones

                                                  </p>



                                                  <p class="text" style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      Se tendrá por cubiertos los bienes al sobrevenir desviación, cambio de ruta, transbordo u otra variación del viaje en razón del ejercicio de facultades concedidas al armador o porteador, conforme al contrato de fletamento carta de porte, guía aérea o conocimiento de embarque, así como en caso de omisión involuntaria o error en dichos documentos, en la descripción del buque, del vehículo o del viaje y, en su caso, el Asegurado pagará la prima adicional que corresponda.

                                                  </p>



                                                  <!-- INTERRUPCIÓN -->

                                                  <p class="subsection-title" style="margin:25px 0 10px 0; font-family:Arial, Helvetica, sans-serif; font-size:16px; line-height:24px; font-weight:bold; color:#005897;">

                                                      Interrupción en el transporte

                                                  </p>



                                                  <p class="text" style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      Si durante el transporte sobreviniesen circunstancias anormales, ajenas al Asegurado o a quienes sus intereses represente, no exceptuadas en esta Póliza, que hiciesen necesario que entre los puntos de origen y destinos especificados, los bienes quedaren estacionados o almacenados en bodegas, muelles, plataformas, embarcaderos, malecones u otros lugares, el seguro continuará en vigor.

                                                  </p>



                                                  <p style="text-align: justify; margin:15px 0 0 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      El Asegurado se obliga a pagar la Prima adicional correspondiente, la cual se calculará considerando el durante el cual se otorgue cobertura, pero sin contar los primeros 30 días de tal interrupción.

                                                  </p>



                                                  <p style="text-align: justify; margin:15px 0 0 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      Si la interrupción en el transporte se debe en todo o en parte a causas imputables al Asegurado o de quien intereses represente, o a riesgos no amparados o que estén excluidos de esta Póliza, el seguro cesará desde la fecha de tal interrupción.

                                                  </p>



                                                  <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin-top:20px;">

                                                      <tr>

                                                          <td style="background-color:#fff8e8; border-left:5px solid #f6a91a; padding:18px;">

                                                              <p style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; font-weight:bold; color:#333333;">

                                                                  ES OBLIGACIÓN DEL ASEGURADO DAR AVISO A LA COMPAÑÍA TAN PRONTO TENGA CONOCIMIENTO DE HABERSE PRESENTADO ALGUNAS DE LAS CIRCUNSTANCIAS O SUCESOS PREVISTOS EN LAS CLÁUSULA 8a Y EN ESTA CLÁUSULA YA QUE EL DERECHO A TAL PROTECCIÓN DEPENDE DEL CUMPLIMIENTO POR EL ASEGURADO DE ESTA OBLIGACIÓN DE AVISO.

                                                              </p>

                                                          </td>

                                                      </tr>

                                                  </table>



                                                  <!-- PERNOCTA -->

                                                  <p class="subsection-title" style="margin:25px 0 10px 0; font-family:Arial, Helvetica, sans-serif; font-size:16px; line-height:24px; font-weight:bold; color:#005897;">

                                                      Pernocta

                                                  </p>



                                                  <p class="text" style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      En caso de parada para pernoctar (después de haber transcurrido los primeros 100 Km), el camión y sus trailers (cajas) deberán ser estacionados en sitios o lugares cerrados en los cuales exista iluminación, así como protección y vigilancia pública o privada o en gasolineras con tiendas de conveniencia con espacio para estacionamiento de camiones o destacamentos de la Policía Federal Preventiva (o Policía Federal de Caminos) o casetas de peaje o cobro (hasta un radio máximo de 200 mts. con respecto a éstas) o en paraderos específicamente usados y designados por las autoridades competentes para camiones de Servicio Público Federal, permaneciendo estacionado el camión y sus trailers (cajas) por un lapso no mayor a 8 hrs. continuas en dichos lugares.

                                                  </p>



                                                  <!-- INTERRUPCIONES -->

                                                  <p style="margin:25px 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:15px; line-height:23px; font-weight:bold;">

                                                      En Interrupciones de viaje (qué sean fuera de Almacén) y Pernoctas

                                                  </p>



                                                  <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation">

                                                      <tr>

                                                          <td style="text-align: justify; padding:7px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:22px; color:#333333;">

                                                              • El tracto por ningún motivo puede desenganchar del tráiler (caja) o la plataforma del contenedor

                                                          </td>

                                                      </tr>

                                                      <tr>

                                                          <td style="padding:7px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:22px; color:#333333;">

                                                              • El contenedor por ningún motivo puede cambiar de plataforma ni tocar piso.

                                                          </td>

                                                      </tr>

                                                  </table>



                                                  <!-- INTERRUPCIONES DENTRO DE ALMACÉN -->

                                                  <p style="margin:25px 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:15px; line-height:23px; font-weight:bold;">

                                                      En Interrupciones de viaje dentro de Almacén

                                                  </p>



                                                  <p class="text" style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      Si el embarque está sujeto a las siguientes necesidades de la operación, se podrá llevar a cabo el cambio de unidad (tracto), siempre y cuando se dé aviso previamente a su Agente de Seguros y éste otorgue el visto bueno, dichas operaciones se deben llevar a cabo dentro de un almacén con las medidas de seguridad mínimas requeridas (que las instalaciones cuenten cerca o barda perimetral, control de entradas y salidas, personal de vigilancia las 24 horas / 365 días, y C.C.T.V.):

                                                  </p>



                                                  <p style="text-align: justify; margin:15px 0 0 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Salida de puerto con dirección a una bodega o almacén privado en donde el cambio de tracto se lleve a cabo en el interior del recinto, con la finalidad de cambiar la unidad que solo hace el arrastre de puerto/aeropuerto a dicho recinto para posteriormente enganchar la unidad que hará el arrastre el resto del tránsito.

                                                  </p>



                                                  <p style="text-align: justify; margin:15px 0 0 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      Si la Interrupción o la variación en el transporte se debe en todo o en parte a causas imputadas al Solicitante y/o Beneficiario o de quien sus intereses represente o a riesgos no amparados por la presente póliza o que estén excluidos de esta póliza, el seguro cesará desde la fecha de tal interrupción.

                                                  </p>



                                                  <p style="margin:15px 0 0 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      El Solicitante y/o Beneficiario se obliga a pagar la prima adicional correspondiente.

                                                  </p>



                                                  <p style="text-align: justify; margin:15px 0 0 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      Es obligación del Solicitante y/o Beneficiario dar aviso a su Agente de Seguros tan pronto tenga conocimiento de haberse presentado alguna de las circunstancias o sucesos previstos en las Variaciones, Pernoctas y/o Interrupciones en el Transporte, y adicional contar con el visto bueno del Agente de Seguros, ya que el derecho a la misma depende del cumplimiento por el Solicitante y/o Beneficiario de esta obligación de dar aviso y obtener autorización.

                                                  </p>



                                              </td>

                                          </tr>

                                      </table>



                                      <!-- ================================================= -->

                                      <!-- CIERRE -->

                                      <!-- ================================================= -->

                                      <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin-top:35px;">

                                          <tr>

                                              <td style="border-top:1px solid #dfe3e6; padding-top:25px;">



                                                  <p class="text" style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      Si usted tiene alguna duda o mínima inquietud respecto a la información que se encuentra en estos documentos, por favor comuníquese de inmediato con cualquiera de sus ejecutivos para poder orientarle o asesorarle y en caso de ser necesario, programemos una capacitación totalmente gratuita a usted y su equipo, las veces que sean convenientes considerando cualquier parte de la República Mexicana y en Centroamérica.

                                                  </p>



                                                  <p style="margin:20px 0 0 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      Nos reiteramos a sus órdenes para su próxima solicitud.

                                                  </p>



                                              </td>

                                          </tr>

                                      </table>



                                  </td>

                              </tr>



                              <!-- ===================================================== -->

                              <!-- FOOTER -->

                              <!-- ===================================================== -->

                              <tr>

                                  <td align="center" style="background-color:transparent; padding:0 40px;">

                                      <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="width:100%; background-color:#005897;">
                                          <tr><td style="padding:25px 20px;">



                                      <p style="text-align: justify; margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:13px; line-height:21px; color:#ffffff;">

                                          Este correo es generado automáticamente a través de nuestro sistema. En caso de dudas o aclaraciones, favor de ponerse en contacto con su ejecutivo de operaciones asignado, quien le atenderá con gusto.

                                      </p>



                                      <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation">

                                          <tr>

                                              <td style="height:3px; background-color:#f6a91a; font-size:1px; line-height:3px;">

                                                  &nbsp;

                                              </td>

                                          </tr>

                                      </table>



                                      <p class="subsection-title" style="margin:15px 0 0 0; font-family:Arial, Helvetica, sans-serif; font-size:12px; line-height:18px; color:#dceaf3;">

                                          SAC Risk Solutions S.C.

                                      </p>

                                          </td></tr>
                                      </table>

                                  </td>

                              </tr>



                          </table>

                          <!-- FIN CONTENEDOR DEL CORREO -->



                      </td>

                  </tr>

              </table>

              <!-- FIN CONTENEDOR PRINCIPAL -->



          </body>

          </html>
        `

    }else{
        
        htmlTemplate=`
        <!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>¡Su mercancía ya se encuentra bajo cobertura!</title>
<style type="text/css">
body{margin:0!important;padding:0!important;width:100%!important;background-color:#f4f6f8;font-family:Arial,Helvetica,sans-serif;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;}
table{border-spacing:0;border-collapse:collapse;}
@media only screen and (max-width:700px){.container{width:100%!important;max-width:100%!important;}.content{padding:25px 20px!important;}.mobile-title{font-size:18px!important;line-height:25px!important;}}
</style>
</head>
<body style="margin:0;padding:0;background-color:#f4f6f8;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background-color:#f4f6f8;"><tr><td align="center" style="padding:25px 10px;">
<table class="container" role="presentation" width="680" cellpadding="0" cellspacing="0" border="0" style="width:680px;max-width:680px;background-color:#ffffff;">
<tr>
    <td align="center" style="padding:10px 0;">
        <img
            src=${logoSac}
            width="220"
            alt="SAC Risk Solutions"
            style="display:block; width:220px; max-width:100%; height:auto; border:0;"
        >
    </td>
</tr>
<tr><td align="center" style="padding:0 40px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background-color:#005897;"><tr><td align="center" style="padding:25px 20px;"><p class="mobile-title" style="margin:0;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:24px;line-height:32px;font-weight:bold;color:#ffffff;">¡Su mercancía ya se encuentra bajo cobertura!</p></td></tr></table></td></tr>
<tr><td class="content" style="padding:35px 40px;">
<p style="margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:23px;color:#333333;text-align: justify;">En adjunto encontrará su certificado, junto con los Términos y Condiciones de la Póliza de Transporte a los que se encuentra sujeto.</p>
<p style="margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:23px;color:#333333;text-align: justify;">En dichos Términos y Condiciones se encuentra toda la información a la que está sujeto cada uno de los embarques asegurados mediante la emisión de un certificado, información que tanto el solicitante como el beneficiario deben tener al alcance y conocer. Entre algunos puntos relevantes encontrará las cláusulas, coberturas, exclusiones, límites y sublímites de responsabilidad en cuanto suma asegurada, los orígenes y destinos permitidos, lineamientos, las Garantías de Cobertura (Medidas de Seguridad Obligatorias) a las que deben de estar sujetas todos y cada uno de los embarques asegurados para que cuenten con cobertura; entre otros datos también muy importantes, por lo cual es de vital importancia que el Solicitante y el Beneficiario los lean.</p>

					<table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation">

                                          <tr>

                                              <td style="border-left:5px solid #005897; background-color:#f1f7fb; padding:20px 20px;">



                                                  <p class="section-title" style="margin:0 0 15px 0; font-family:Arial, Helvetica, sans-serif; font-size:20px; line-height:28px; font-weight:bold; color:#005897;">

                                                      INTERÉS ASEGURABLE

                                                  </p>



                                                  <p class="text" style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      La única figura que tiene la facultad para ser acreedor a indemnización derivada del reclamo de un siniestro, en caso de que este se dictamine como PROCEDENTE posterior a su previo análisis, es única y exclusivamente el Beneficiario designado en cada Certificado de Aseguramiento, quien primeramente deberá demostrar documentalmente:

                                                  </p>

<p style="margin:0 0 8px 0;padding-left:18px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:22px;color:#333333;">1.	Nacionalidad mexicana</p>
<p style="margin:0 0 8px 0;padding-left:18px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:22px;color:#333333;">2.	La propiedad de los bienes asegurados.</p>



                                                  <p style="text-align: justify; margin:15px 0 0 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      En caso de que el nombre del beneficiario indicado en el certificado esté incorrecto o NO sea la misma persona física o moral que acredite el interés asegurable en mención, será motivo de exclusión de cobertura.

                                                  </p>

                                              </td>

                                          </tr>

                                      </table>

<p style="margin:24px 0 5px 0;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:20px;line-height:28px;font-weight:bold;color:#005897;">GARANTÍAS DE COBERTURA</p>
<p style="text-align:center;margin:6px 0; font-family:Arial, Helvetica, sans-serif; font-size:15px; line-height:22px; font-weight:bold; color:#f6a91a;">

                                                      (MEDIDAS DE SEGURIDAD OBLIGATORIAS)

                                                  </p>
<p style="text-align: justify;margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:23px;color:#333333;">Es condición obligatoria para la presente cobertura que se deberán cumplir con las siguientes medidas de prevención con el objeto de evitar o minimizar las posibles pérdidas y/o daños a los bienes asegurados; y queda acordado que los bienes asegurados quedarán sin cobertura por parte de esta póliza en el momento en que el Solicitante y/o Beneficiario y/o a quien quiera que éste contrate no cumpla con cualquiera de ellas:</p>

					<table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin-bottom:12px;">

                                          <tr>

                                              <td style="padding:16px 18px; background-color:#f8f9fa; border-left:4px solid #f6a91a;">

                                                  <p class="bullet" style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Para el transporte en buque el Solicitante o Beneficiario garantiza la transportación bajo cubierta a menos que la mercancía sea transportada dentro de contenedor cerrado en buque porta contenedores.

                                                  </p>

                                              </td>

                                          </tr>

                                      	</table>

					<table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin-bottom:12px;">

                                          <tr>

                                              <td style="padding:16px 18px; background-color:#f8f9fa; border-left:4px solid #f6a91a;">

                                                  <p class="bullet" style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Para cualquier transporte terrestre, el asegurado garantizará el uso de caminos de cuota cuando estén disponibles, además de usar trailers portacontenedores o caja metálica cerrada o vehículos abiertos (plataformas, redilas o similares) cubiertos con lonas en perfecto estado (sin roturas, orificios, rasgaduras o defectos similares) y correctamente fijadas al medio transportador, en caso contrario, las coberturas de mojadura y oxidación (si han sido contratadas) serán nulas e inválidas.

                                                  </p>

                                              </td>

                                          </tr>

                                      	</table>

					<table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin-bottom:12px;">

                                          <tr>

                                              <td style="padding:16px 18px; background-color:#f8f9fa; border-left:4px solid #f6a91a;">

                                                  <p class="bullet" style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Única y exclusivamente quedarán autorizadas las paradas en ruta de embarques terrestres en los siguientes casos y/ o supuestos: En caso de que la ruta empleada en el transporte requiera realizar paradas por reabastecimiento de combustible, necesidades fisiológicas del chofer y/o alimentación, estas paradas deberán ser realizadas después de haber transcurrido 100 Km. desde el origen del embarque, cualquier otro tipo de parada ajena o no relacionada a la actividad comercial del Solicitante o Beneficiario está totalmente prohibida. Las revisiones mecánicas y/o fijado de la carga al contenedor y/o carga inicial de combustible deberán ser realizados antes de la salida del embarque. En las paradas por reabastecimiento de combustible, necesidades fisiológicas del chofer y/o alimentación permitidas, el camión y sus tráileres (cajas) deberán ser estacionados en sitios o lugares en los cuales exista iluminación, así como protección policial o privada o en gasolineras con tiendas de conveniencia con espacio para estacionamiento de camiones o destacamentos de la Policía Federal Preventiva (o Policía Federal de Caminos) o casetas de peaje o cobro (hasta un radio máximo de 200 mts. con respecto a éstas) o en paraderos específicamente usados y designados por las autoridades competentes para camiones de Servicio Público Federal. En caso de parada para pernocta o descanso, el camión y sus tráileres (cajas) deberán ser estacionados en sitios o lugares cerrados en los cuales exista iluminación, así como protección y vigilancia pública o privada o en gasolineras con tiendas de conveniencia con espacio para estacionamiento de camiones o destacamentos de la Policía Federal Preventiva (o Policía Federal de Caminos) o casetas de peaje o cobro (hasta un radio máximo de 200 mts. con respecto a éstas) o en paraderos específicamente usados y designados por las autoridades competentes para camiones de Servicio Público Federal, permaneciendo estacionado el camión y sus tráilers (cajas) por un lapso no mayor a 8 hrs. continuas en dichos lugares.

                                                  </p>

                                              </td>

                                          </tr>

                                      	</table>

					<table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin-bottom:12px;">

                                          <tr>

                                              <td style="padding:16px 18px; background-color:#f8f9fa; border-left:4px solid #f6a91a;">

                                                  <p class="bullet" style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Para la cobertura de estadía en recintos no fiscales (72 horas), la cobertura se encuentra sujeta a que las instalaciones cuenten cerca o barda perimetral, control de entradas y salidas, personal de vigilancia las 24 horas / 365 días, y C.C.T.V.. De igual manera la mercancía asegurada deberá de mantenerse dentro del contenedor o trailer y el mismo enganchado al tracto.

                                                  </p>

                                              </td>

                                          </tr>

                                      	</table>

					<table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin-bottom:12px;">

                                          <tr>

                                              <td style="padding:16px 18px; background-color:#f8f9fa; border-left:4px solid #f6a91a;">

                                                  <p class="bullet" style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Deberán usar sellos y/o candados en buen estado de acero o naval locks para contenedores y trailers.

                                                  </p>

                                              </td>

                                          </tr>

                                      	</table>

					<table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin-bottom:12px;">

                                          <tr>

                                              <td style="padding:16px 18px; background-color:#f8f9fa; border-left:4px solid #f6a91a;">

                                                  <p class="bullet" style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Deberán utilizar vehículos propios y/o de terceros contratados por el Beneficiario y/o Contratante de la cobertura, equipados con sistemas de rastreo satelital (GPS o similar), operativos y funcionales durante todo el trayecto, con seguimiento y monitoreo de posición constante (cada 15 minutos) con la finalidad de detectar desviaciones o paradas no programadas en la ruta. En caso de desvío, parada o variación en la ruta no programada o falta de localización del operador de la unidad, la empresa encargada del monitoreo deberá dar aviso inmediato a las autoridades judiciales correspondientes y activar su Protocolo de reacción obligatorio para la recuperación de la carga.

                                                  </p>

                                              </td>

                                          </tr>

                                      	</table>

					<table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin-bottom:12px;">

                                          <tr>

                                              <td style="padding:16px 18px; background-color:#f8f9fa; border-left:4px solid #f6a91a;">

                                                  <p class="bullet" style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • El monitoreo a la unidad transportadora lo puede llevar a cabo la misma línea Transportista o en su defecto una empresa especializada en monitoreo satelital.

                                                  </p>

                                              </td>

                                          </tr>

                                      	</table>

					<table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin-bottom:12px;">

                                          <tr>

                                              <td style="padding:16px 18px; background-color:#f8f9fa; border-left:4px solid #f6a91a;">

                                                  <p class="bullet" style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • La empresa encargada de esta actividad debe contemplar dentro del mismo Monitoreo Satelital que se lleve a cabo el registro o bitácora del posicionamiento de la unidad sobre la ruta programada. Este reporte debe contemplar un listado que enuncie un registro cada 15 minutos en donde se muestre la hora con minutos y las coordenadas de latitud y longitud.

                                                  </p>

                                              </td>

                                          </tr>

                                      	</table>

					<table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin-bottom:12px;">

                                          <tr>

                                              <td style="padding:16px 18px; background-color:#f8f9fa; border-left:4px solid #f6a91a;">

                                                  <p class="bullet" style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Revisión exhaustiva del interior de los medios de conducción, para detectar residuos o aromas de la carga.

                                                  </p>

                                              </td>

                                          </tr>

                                      	</table>

					<!-- GARANTÍA 5 -->

                                      <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin-bottom:12px;">

                                          <tr>

                                              <td style="padding:16px 18px; background-color:#f8f9fa; border-left:4px solid #f6a91a;">

                                                  <p class="bullet" style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Monitoreo satelital [Monitoreo del GPS de la unidad transportadora (tractocamión)]: Puede ser llevado a cabo por el mismo Solicitante y/o Beneficiario o en su defecto por una empresa especializada en este servicio, cualquiera de las mencionadas qué cuente con una Central de Seguridad para Monitoreo con operatividad 24/7 y aplica para todos y cada uno de los embarques qué asegurados y que circulen en modalidad terrestre desde su salida a ruta hasta su destino final, ya sean con unidades transportadoras (tractocamión de arrastre) propias y/o de terceros, sin importar cuales son los bienes asegurados y cuál es el valor los mismos, dichas unidades deberán contar con la instalación de un dispositivo de geoposicionamiento satelital (GPS) operativo y funcional durante todo el trayecto.

                                                  </p>

						<p class="bullet" style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      Este GPS además, debe ser Monitoreado Satelitalmente y de manera activa (constante) con el propósito asegurarse de qué dicho dispositivo esté reportando al menos cada 15 minutos el posicionamiento de latitud y longitud del embarque, con el objetivo de qué en caso de una incidencia (parada o desviación de ruta no programadas o autorizadas, o falta de localización del operador) el monitorista qué está ejecutando dicho monitoreo active un Protocolo de Reacción en el cual se incluya hacer un aviso INMEDIATO a las autoridades correspondientes y en caso de ser un tránsito terrestre mexicano, hacer el reporte ante el 911.

                                                </p>

						<p class="bullet" style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      Así mismo la empresa encargada de esta actividad debe contemplar dentro del Monitoreo Satelital que se lleve a cabo el registro o bitácora del posicionamiento de la unidad sobre la ruta programada. Esta bitácora debe contemplar un listado que enuncie un registro al menos en cada 15 minutos en donde se muestre la hora con minutos y las coordenadas de latitud y longitud la unidad se va posicionando en la ruta. Dicha bitácora debe contener datos completos de la empresa que llevó a cabo el servicio de monitoreo, la fecha y hora en la que comenzó dicho servicio, las placas y el número económico de la unidad transportista que fue objeto del servicio de Monitoreo Satelital.

                                                </p>

                                              </td>

                                          </tr>

                                      </table>


<table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin-top:25px;">

                                          <tr>

                                              <td style="background-color:#fff8e8; border-left:5px solid #f6a91a; padding:20px;">



                                                  <p style="margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:18px; line-height:25px; font-weight:bold; color:#005897;">

                                                      IMPORTANTE

                                                  </p>



                                                  <p style="text-align: justify; margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Hay que considerar qué un GPS instalado en un tractocamión qué NO es monitoreado resulta ser un artefacto sin ninguna utilidad.

                                                  </p>



                                                  <p style="text-align: justify; margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • El aviso inmediato a las autoridades es independiente de la denuncia o declaración de la narración de los hechos que se realice ante el Ministerio Público.

                                                  </p>



                                                  <p style="text-align: justify; margin:0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • En caso de reclamo por siniestro, el documento bitácora del monitoreo del gps será requerido como indispensable para poder llevar a cabo el análisis y dictamen por parte del Despacho de Ajustes.

                                                  </p>



                                              </td>

                                          </tr>

                                      </table>


<p style="margin:15px 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:23px;color:#333333;">Esta medida de seguridad aplica para cualquier tránsito terrestre.</p>

<p style="margin:20px 0 10px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; font-weight:bold;">

                                                      Custodia Satelital y/o Custodia Electrónica

                                                  </p>


<p style="text-align: justify; margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:23px;color:#333333;">[Monitoreo del GPS Portátil instalado en la caja o contenedor qué resguarda los bienes asegurados transportados]: Debe ser llevado a cabo por una empresa especializada en este servicio, contratada por el Solicitante y/o Beneficiario del certificado de seguro de transporte, siempre y cuando dicha empresa de custodia satelital y/o electrónica cumpla con los siguientes requisitos:</p>
<p style="text-align: justify; margin:0 0 8px 0;padding-left:18px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:22px;color:#333333;">•	Cuente con permisos de operación y registros vigentes ante las autoridades competentes.</p>
<p style="text-align: justify; margin:0 0 8px 0;padding-left:18px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:22px;color:#333333;">•	Tenga documentados todos los protocolos de acción y reacción en caso de contingencias.</p>
<p style="text-align: justify; margin:0 0 8px 0;padding-left:18px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:22px;color:#333333;">•	En caso de siniestro, proporcione una bitácora detallada del servicio donde se compruebe documentalmente que se ejecutó el servicio 24/7 desde una Central de monitoreo especializada.</p>
<p style="text-align: justify; margin:0 0 8px 0;padding-left:18px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:22px;color:#333333;">•	En caso de desvío de ruta y/o pérdida de comunicación y/o posición de la unidad, el operador active el protocolo de reacción y realice el aviso inmediato a las autoridades competentes.</p>
<p style="text-align: justify; margin:0 0 8px 0;padding-left:18px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:22px;color:#333333;">•	La empresa contratada debe contar con una Central de Seguridad para Monitoreo con operatividad 24/7</p>
<p style="text-align: justify; margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:23px;color:#333333;">Este GPS PORTÁTIL, debe ser Monitoreado Satelitalmente y de manera activa (constante) con el propósito de asegurarse de qué dicho dispositivo esté reportando al menos cada 15 minutos el posicionamiento de latitud y longitud del embarque, con el objetivo de qué en caso de una incidencia (parada o desviación de ruta no programadas o autorizadas, o falta de localización del operador) el monitorista qué está ejecutando dicho monitoreo active un Protocolo de Reacción en el cual se incluya hacer un aviso INMEDIATO a las autoridades correspondientes y en caso de ser un tránsito terrestre mexicano, hacer el reporte ante el 911.</p>
<p style="text-align: justify; margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:23px;color:#333333;">Así mismo la empresa encargada de esta actividad debe contemplar dentro del Monitoreo Satelital que se lleve a cabo el registro o bitácora del posicionamiento de la unidad sobre la ruta programada. Esta bitácora debe contemplar un listado que enuncie un registro al menos en cada 15 minutos en donde se muestre la hora con minutos y las coordenadas de latitud y longitud conforme la unidad se va posicionando en la ruta. Dicha bitácora debe contener los datos completos de la empresa que llevó a cabo el servicio de monitoreo, la fecha y hora en la que comenzó dicho servicio, las placas y el número económico de la unidad transportista que fue objeto del servicio de Monitoreo Satelital.</p>

<table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin-top:25px;">

                                          <tr>

                                              <td style="background-color:#fff8e8; border-left:5px solid #f6a91a; padding:20px;">



                                                  <p style="margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:18px; line-height:25px; font-weight:bold; color:#005897;">

                                                      IMPORTANTE

                                                  </p>



                                                  <p style="text-align: justify; margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Hay que considerar qué un GPS instalado en un tractocamión qué NO es monitoreado resulta ser un artefacto sin ninguna utilidad.

                                                  </p>



                                                  <p style="text-align: justify; margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • El aviso inmediato a las autoridades es independiente de la denuncia o declaración de la narración de los hechos que se realice ante el Ministerio Público.

                                                  </p>



                                                  <p style="text-align: justify; margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • En caso de reclamo por siniestro, el documento bitácora del monitoreo del gps será requerido como indispensable para poder llevar a cabo el análisis y dictamen por parte del Despacho de Ajustes.

                                                  </p>

						<p style="text-align: justify; margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Este Monitoreo aplica para los embarques qué queden asegurados y que circulen en modalidad terrestre desde su salida a ruta hasta su destino final, de acuerdo a los siguientes supuestos:

                                                  </p>

						<p style="text-align: justify; margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      A.  El Solicitante y/o Beneficiario deberá garantizar el uso de CUSTODIA SATELITAL y/o CUSTODIA ELECTRÓNICA para todos los Embarques con bienes asegurados con valor igual o superior a USD $80,000.00 qué contengan cualquiera de los commodities clasificados como sensibles a robo:

                                                  </p>

						<p style="text-align: justify; margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Algodón en cualquier presentación

                                                  </p>

						<p style="text-align: justify; margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Harina de pescado

                                                  </p>

						<p style="text-align: justify; margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Pescados y mariscos

                                                  </p>

						<p style="text-align: justify; margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Material de desecho

                                                  </p>

						<p style="text-align: justify; margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Combustibles

                                                  </p>

						<p style="text-align: justify; margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Puros y/o cigarros no cubanos

                                                  </p>

						<p style="text-align: justify; margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Alimentos frescos y/o perecederos

                                                  </p>

						<p style="text-align: justify; margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Azúcar

                                                  </p>

						<p style="text-align: justify; margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Farmacéuticos

                                                  </p>

						<p style="text-align: justify; margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Moda/Fashion: Textiles (incluyendo, pero no limitando a ropa: telas, tejidos, tapetes, alfombras, hilos, hilazas, listones, estambres, etc.). Gorras y/o Sombreros, Calzado, Bolsos, carteras y/o similares, Lentes, anteojos, gafas y/o sus accesorios

                                                  </p>

						<p style="text-align: justify; margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Abarrotes, vinos y licores

                                                  </p>

						<p style="text-align: justify; margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Acero (en cualquier presentación)

                                                  </p>

						<p style="text-align: justify; margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Material de construcción

                                                  </p>

						<p style="text-align: justify; margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Cobre (en cualquier presentación)

                                                  </p>

						<p style="text-align: justify; margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      • Aluminio (en cualquier presentación)

                                                  </p>

						<p style="text-align: justify; margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; color:#333333;">

                                                      B.  El Solicitante y/o Beneficiario deberá garantizar el uso de CUSTODIA SATELITAL y/o CUSTODIA ELECTRÓNICA para todos los embarques con bienes asegurados con valor igual o mayor a USD $300,000.00

                                                  </p>

                                              </td>

                                          </tr>

                                      </table>



<p style="text-align: justify; margin:15px 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:23px;color:#333333;"><b>NOTA:</b> esta medida de seguridad (Custodia Satelital y/o Custodia Electrónica) puede ser sustituida por un Monitoreo Satelital del GPS del tractocamión siempre y cuando se lleve a cabo por la Central de Monitoreo de SAFELINK TRACKING.</p>
<p style="text-align: justify; margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:23px;color:#333333;">Esta medida de seguridad aplica para cualquier tránsito terrestre dentro de la República Mexicana.</p>

<p style="margin:20px 0 10px 0;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:24px;font-weight:bold;color:#005897;">Monitoreo Satelital de SAFELINK TRACKING (en caso de que esta medida sustituya a la medida de seguridad anterior que es la CUSTODIA SATELITAL)</p>

<p style="text-align: justify; margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:23px;color:#333333;">La Medida de Seguridad de Custodia Satelital y/o Custodia Electrónica descrita en el punto anterior, podrá ser sustituida por el servicio de Monitoreo Satelital de SAFELINK TRACKING.</p>
<p style="text-align: justify; margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:23px;color:#333333;">Este servicio consiste en el mismo Monitoreo qué se describe en el punto Monitoreo Satelital pero llevado a cabo específicamente por la Central de Monitoreo de SAFELINK TRACKING, la cual está validada y autorizada por la Compañía de Seguros.</p>
<p style="text-align: justify; margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:23px;color:#333333;">En caso de que el Solicitante y/o Beneficiario del certificado de seguro de transporte decida contratar el servicio de monitoreo activo a través de SafeLink Tracking, razón social: (Link BG México, S. A.P.I. de C.V), se entenderá como el seguimiento especializado 24/7 a través de la Central de Monitoreo de SafeLink Tracking al embarque terrestre a través de la interconexión con la cuenta espejo del GPS instalado en el tractocamión. Este monitoreo garantiza la ejecución de un protocolo de reacción en coordinación con las autoridades y reporte al 911, en caso de cualquier variación de ruta, pérdida de señal del GPS o de contacto con el operador ó cualquier otra incidencia, y en este caso de que el servicio contratado presente alguna irregularidad, falla y/o intermitencia, este hecho, no será motivo de rechazo de la reclamación por siniestro, siendo aplicable en su lugar un incremento del 100% en el deducible (es decir el doble del deducible) aplicable de acuerdo a los términos y condiciones.</p>

						<p style="margin:20px 0 10px 0; font-family:Arial, Helvetica, sans-serif; font-size:14px; line-height:23px; font-weight:bold;">

                                                      Custodia Armada

                                                  </p>

<p style="text-align: justify; margin:0 0 8px 0;padding-left:18px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:22px;color:#333333;">La Custodia Armada es la implementación de una unidad de escolta conformada por dos custodios armados viajando en un vehículo separado e independiente al medio conductor transportador, encomendada a vigilar y proteger los bienes asegurados en su trayecto, desde su salida a ruta hasta su destino. La empresa encargada de la custodia deberá contar con permiso de operación y registros vigentes ante las autoridades competentes. Esta medida aplica para tránsitos terrestres dentro de la República Mexicana y Centroamérica (Belice, Costa Rica, El Salvador, Guatemala, Honduras, Nicaragua y Panamá).</p>
<p style="text-align: justify; margin:0 0 8px 0;padding-left:18px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:22px;color:#333333;">A.	El Solicitante y/o Beneficiario deberá garantizar el uso de CUSTODIA ARMADA para todos los Embarques con bienes asegurados con valor igual o superior a USD $150,000.00 qué contengan cualquiera de los commodities clasificados como sensibles a robo:</p>
<p style="margin:0 0 8px 0;padding-left:18px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:22px;color:#333333;">•	Farmacéuticos</p>
<p style="text-align: justify; margin:0 0 8px 0;padding-left:18px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:22px;color:#333333;">•	Electrónicos de consumo (incluyendo pero no limitado a: Equipos de cómputo, laptops, desktops, tabletas electrónicas, televisores y/o pantallas, equipos de audio y/o video cámaras fotográficas, videojuegos, consolas) ya sean los items en mención, sus refacciones y/o sus accesorios.</p>
<p style="margin:0 0 8px 0;padding-left:18px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:22px;color:#333333;">•	Cobre (en cualquier presentación)</p>
<p style="text-align: justify; margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:23px;color:#333333;">Esta medida de seguridad aplica para cualquier tránsito terrestre dentro de la República Mexicana</p>
<p style="text-align: justify; margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:23px;color:#333333;">Es causa de exclusión de cobertura el NO cumplir con cualquiera de las garantías de cobertura (medidas de seguridad obligatorias) y/o cualquier lineamiento o requerimiento enunciado en el presente documento.</p>

<p style="text-align: justify; margin:0 0 8px 0;padding-left:18px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:22px;color:#333333;">•	Cláusula para Cargas Proyecto y Proyectos Especiales</p>
<p style="text-align: justify; margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:23px;color:#333333;">Es condición obligatoria para la presente cobertura que ADEMÁS de cumplir con las GARANTÍAS DE COBERTURA / MEDIDAS DE PREVENCIÓN (MEDIDAS DE SEGURIDAD OBLIGATORIAS) descritas anteriormente, de manera ADICIONAL se deberá de cumplir con todas y cada una de las MEDIDAS DE SEGURIDAD OBLIGATORIAS y cualquier otro lineamiento requerido a través del “SLIP” de cobertura para Cargas Proyecto y Proyectos Especiales, con el objeto de evitar o minimizar las posibles pérdidas y/o daños a los bienes asegurados objetos de dicho “SLIP”.</p>
<p style="margin:24px 0 14px 0;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:20px;line-height:28px;font-weight:bold;color:#005897;">PROTECCIÓN ADICIONAL</p>
<p style="margin:20px 0 10px 0;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:24px;font-weight:bold;color:#005897;">Variaciones del transporte</p>
<p style="text-align: justify; margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:23px;color:#333333;">Los bienes asegurados se cubrirán al sobrevenir alguna desviación, cambio de ruta, trasbordo, u otra variación del viaje en razón del ejercicio de facultades concedidas al armador o porteador, conforme al contrato de fletamento, carta de porte, guía aérea o conocimiento de embarque, así como en caso de omisión involuntaria o error en dichos documentos, en la descripción de los bienes, del buque, del vehículo o del viaje y en su caso el Solicitante y/o Beneficiario, pagará la prima adicional que corresponda.</p>
<p style="margin:20px 0 10px 0;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:24px;font-weight:bold;color:#005897;">Interrupción en el transporte</p>
<p style="text-align: justify; margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:23px;color:#333333;">Si durante el transporte sobrevienen circunstancias anormales, ajenas al Solicitante y/o Beneficiario o quien sus intereses representen, no exceptuadas en esta póliza, que hicieren necesario que, entre los puntos de origen y destino especificados, los bienes quedaren estacionados o almacenados en bodegas, muelles, plataformas, embarcaderos, malecones u otros lugares diseñados o adaptados para el almacenamiento de mercancías, el seguro continuará en vigor.</p>

<p style="text-align: justify; margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:23px;color:#333333;">El Solicitante y/o Beneficiario se obliga a pagar la prima adicional correspondiente.</p>
<p style="text-align: justify; margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:23px;color:#333333;">Si la interrupción en el transporte se debe en todo o en parte a causas imputadas al Solicitante y/o Beneficiario o de quien sus intereses represente o a riesgos no amparados por la presente póliza o que estén excluidos de esta póliza, el seguro cesará desde la fecha de tal interrupción.</p>
<p style="text-align: justify; margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:23px;color:#333333;">Es obligación del Contratante o Beneficiario dar aviso a su Agente de Seguros quien mantendrá informado a la aseguradora tan pronto tenga conocimiento de haberse presentado alguna de las circunstancias o sucesos previstos en las cláusulas.</p>
<p style="text-align: justify; margin:20px 0 10px 0;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:24px;font-weight:bold;color:#005897;">Pernocta</p>
<p style="text-align: justify; margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:23px;color:#333333;">En caso de parada para pernocta (después de haber transcurrido los primeros 100 km), el camión y sus trailers (cajas) deberán ser estacionados en sitios o lugares cerrados en los cuales exista iluminación, así como protección y vigilancia pública o privada o en gasolineras con tiendas de conveniencia con espacio para estacionamiento de camiones o destacamentos de la Policía Federal Preventiva (o Policía Federal de Caminos) o casetas de peaje o cobro (hasta un radio máximo de 200 mts. con respecto a éstas) o en paraderos específicamente usados y designados por las autoridades competentes para camiones de Servicio Público Federal, permaneciendo estacionada la unidad que transporta los bienes asegurados por un lapso no mayor a 8 hrs. continuas en dichos lugares.</p>
<p style="text-align: justify; margin:20px 0 10px 0;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:24px;font-weight:bold;color:#005897;">En Interrupciones de viaje y Pernoctas</p>
<p style="text-align: justify; margin:0 0 8px 0;padding-left:18px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:22px;color:#333333;">•	El tracto por ningún motivo puede desenganchar del tráiler (caja) o la plataforma del contenedor.</p>
<p style="margin:0 0 8px 0;padding-left:18px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:22px;color:#333333;">•	El contenedor por ningún motivo puede cambiar de plataforma ni tocar piso.</p>
<p style="text-align: justify; margin:0 0 8px 0;padding-left:18px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:22px;color:#333333;">•	La mercancía por ningún motivo se puede desconsolidar, pasar a otra caja o contenedor ni tocar piso.</p>
<p style="margin:0 0 8px 0;padding-left:18px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:22px;color:#333333;">•	Los sellos y candados por ningún motivo se pueden abrir</p>
<p style="margin:20px 0 10px 0;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:24px;font-weight:bold;color:#005897;">En Interrupciones de viaje dentro de Almacén</p>

<p style="text-align: justify; margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:23px;color:#333333;">Si el embarque está sujeto a las siguientes necesidades de la operación, se podrá llevar a cabo el cambio de unidad (tracto) y/o el traspaleo, siempre y cuando se dé aviso previamente a su Agente de Seguros y éste otorgue el visto bueno:</p>
<p style="text-align: justify; margin:0 0 8px 0;padding-left:18px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:22px;color:#333333;">•	Salida de puerto con dirección a una bodega o almacén privado (con barda perimetral o maya ciclónica, con control de entradas y salidas, buena iluminación, personal de vigilancia y cámaras de vigilancia con circuito cerrado) en donde el cambio de tracto y/o traspaleo se lleve a cabo en el interior del recinto, con la finalidad de cambiar la unidad que solo hace el arrastre de puerto/aeropuerto a dicho recinto para enganchar la que hará el arrastre el resto y mayor tramo del trayecto</p>
<p style="text-align: justify; margin:0 0 8px 0;padding-left:18px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:22px;color:#333333;">•	Salida de puerto con dirección a una bodega o almacén privado (con barda perimetral o maya ciclónica, con control de entradas y salidas, buena iluminación, personal de vigilancia y cámaras de vigilancia con circuito cerrado) en donde el cambio de tracto y/o traspaleo se lleve a cabo en el interior del recinto, con la finalidad de dividir el embarque en 2 sencillos de uno que sale full de puerto/aeropuerto, los cuales sean arrastrados por 2 tractos que harán el arrastre el resto y mayor tramo del trayecto. Estas operaciones están sujetas a salir en intervalos de tiempo entre una unidad y otra por lo menos de 2 horas. Si la Interrupción o la variación en el transporte se debe en todo o en parte a causas imputadas al Contratante y/o Beneficiario o de quien sus intereses represente o a riesgos no amparados por la presente póliza o que estén excluidos de esta póliza, el seguro cesará desde la fecha de tal interrupción. El Contratante y/o Beneficiario se obliga a pagar la prima adicional correspondiente</p>
<p style="text-align: justify; margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:23px;color:#333333;">Es obligación del Contratante y/o Beneficiario dar aviso a su Agente de Seguros tan pronto tenga conocimiento de haberse presentado alguna de las circunstancias o sucesos previstos en las Variaciones e Interrupciones en el Transporte, y adicional contar con el visto bueno del Agente de Seguros, ya que el derecho a la misma depende del cumplimiento por el Contratante y/o Beneficiario de esta obligación.</p>
<p style="text-align: justify; margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:23px;color:#333333;">Si usted tiene alguna duda o mínima inquietud respecto a la información que se encuentra en estos documentos, por favor comuníquese de inmediato con cualquiera de sus ejecutivos para poder orientarle o asesorarle y en caso de ser necesario, programemos una capacitación totalmente gratuita a usted y su equipo, las veces que sean convenientes considerando cualquier parte de la República Mexicana y en Centroamérica.</p>
<p style="text-align: justify; margin:22px 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:23px;color:#333333;">Nos reiteramos a sus órdenes para su próxima solicitud</p>
</td></tr>

<tr>

                                  <td align="center" style="background-color:transparent; padding:0 40px;">

                                      <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="width:100%; background-color:#005897;">
                                          <tr><td style="padding:25px 20px;">



                                      <p style="text-align: justify; margin:0 0 12px 0; font-family:Arial, Helvetica, sans-serif; font-size:13px; line-height:21px; color:#ffffff;">

                                          Este correo es generado automáticamente a través de nuestro sistema. En caso de dudas o aclaraciones, favor de ponerse en contacto con su ejecutivo de operaciones asignado, quien le atenderá con gusto.

                                      </p>



                                      <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation">

                                          <tr>

                                              <td style="height:3px; background-color:#f6a91a; font-size:1px; line-height:3px;">

                                                  &nbsp;

                                              </td>

                                          </tr>

                                      </table>



                                      <p style="text-align:center;margin:15px 0 0 0; font-family:Arial, Helvetica, sans-serif; font-size:12px; line-height:18px; color:#dceaf3;">

                                          SAC Risk Solutions S.C.

                                      </p>

                                          </td></tr>
                                      </table>

                                  </td>

                              </tr>
</table></td></tr></table>
</body></html>
        `
    }

    try {
      const response = await this.resend.emails.send({
        from: 'SAC - Seguros <no-reply@sacseguros.cloud>',
        to:email,
        subject: `Envio de certificado || ${seguro.numOperacionSafelinkSeg} || ${seguro.numGuiaSeg}`,
        html: htmlTemplate,
        attachments: [
        {
          filename: filename,
          content: pdfBuffer,
          contentType: 'application/pdf',
        },
        {
        filename: nameFile,
        content: certificadoEnviar,
        contentType: 'application/pdf',
        }
      ],
      });

      return response;
    } catch (error) {
      console.error(error);

      throw new InternalServerErrorException(
        'Error enviando correo',
      );
    }
  }

}