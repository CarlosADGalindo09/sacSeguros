-- =====================================================================================================================
-- FASE 3 · BD-10 Y BD-12: CREACION DE INDICES. MODIFICA EL ESQUEMA: APLICAR SOLO DESPUES DE
--   1) RESPALDO DE LA BASE;
--   2) REVISAR 03_explain.sql SOBRE UNA COPIA CON VOLUMEN REAL (ANTES Y DESPUES) Y CONFIRMAR LA MEJORA;
--   3) CONFIRMAR QUE LA CONSULTA 3 DE 01_diagnostico.sql (FOLIOS REPETIDOS) SALE VACIA.
-- Los nombres coinciden con los @Index(..., { synchronize: false }) de las entidades: el backend no los crea ni los
-- borra al arrancar. Si se crearan con otro nombre, synchronize los BORRARIA en el siguiente arranque.
-- ALGORITHM=INPLACE, LOCK=NONE: InnoDB los crea sin bloquear lecturas ni escrituras. Aun así, hazlo fuera de horario.
-- Para deshacer: DROP INDEX nombre ON tabla;
-- =====================================================================================================================

-- PRIORIDAD 1
CREATE INDEX IDX_seguros_factura ON seguros (idFacturaSeg) ALGORITHM=INPLACE LOCK=NONE;
CREATE INDEX IDX_seguros_cliente ON seguros (idClienteSeg) ALGORITHM=INPLACE LOCK=NONE;
-- REN-01: BUSQUEDA DE CODIGO POSTAL POR SUS PRIMEROS DIGITOS (GET /api/codigo-postal/buscar)
CREATE INDEX IDX_codigo_postal_codigo ON codigo_postal (nomCodigoPostal) ALGORITHM=INPLACE LOCK=NONE;

-- PRIORIDAD 2
CREATE INDEX IDX_seguros_guia ON seguros (numGuiaSeg) ALGORITHM=INPLACE LOCK=NONE;
CREATE INDEX IDX_seguros_usuario ON seguros (idUsuarioSeg) ALGORITHM=INPLACE LOCK=NONE;
CREATE INDEX IDX_facturas_cliente_estatus ON facturas (idClienteF, idEstatusF) ALGORITHM=INPLACE LOCK=NONE;
CREATE INDEX IDX_facturas_pagos_factura ON facturas_pagos (idFacturaFP) ALGORITHM=INPLACE LOCK=NONE;
CREATE INDEX IDX_facturas_pagos_complemento ON facturas_pagos (idComplementoPagoFP) ALGORITHM=INPLACE LOCK=NONE;
CREATE INDEX IDX_bitacora_fecha ON bitacora (fechaB) ALGORITHM=INPLACE LOCK=NONE;

-- BD-12: FOLIO UNICO (FALLA SI HAY FOLIOS REPETIDOS; EN ESE CASO NO SE CREA Y NO SE PIERDE NADA)
CREATE UNIQUE INDEX UQ_cotizaciones_folio ON cotizaciones (folioCot) ALGORITHM=INPLACE LOCK=NONE;
