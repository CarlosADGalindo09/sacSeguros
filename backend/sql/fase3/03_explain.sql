-- =====================================================================================================================
-- FASE 3 · BD-10: EXPLAIN DE LAS CONSULTAS QUE NECESITAN LOS INDICES (SOLO LECTURA)
-- Ejecutar sobre una copia con volumen real ANTES y DESPUES de 02_indices.sql y comparar la columna "type":
-- ALL = recorre toda la tabla; ref / range = usa índice. Los ids son de ejemplo: cámbialos por unos que existan.
-- =====================================================================================================================

-- Detalle y listado de una factura (seguros.service: WHERE idFacturaSeg)
EXPLAIN SELECT idSeguro FROM seguros WHERE idFacturaSeg = 1;
-- Seguros de un cliente (comisiones, dashboard, acceso por cliente)
EXPLAIN SELECT idSeguro FROM seguros WHERE idClienteSeg = 1;
-- Verificar guía al capturar (seguros.service: findOneBy numGuiaSeg)
EXPLAIN SELECT idSeguro FROM seguros WHERE numGuiaSeg = 'GUIA-EJEMPLO';
-- Mis seguros (seguros.service: WHERE idUsuarioSeg)
EXPLAIN SELECT idSeguro FROM seguros WHERE idUsuarioSeg = 1;
-- Cuentas por cobrar y clientes bloqueados (reportes y dashboard)
EXPLAIN SELECT idFactura FROM facturas WHERE idClienteF = 1 AND idEstatusF = 2;
-- Pagos de una factura y cancelación de complementos (facturas-pagos.service, facturas.service)
EXPLAIN SELECT idFacturasPagos FROM facturas_pagos WHERE idFacturaFP = 1;
EXPLAIN SELECT idFacturasPagos FROM facturas_pagos WHERE idComplementoPagoFP = 1;
-- Bitácora por rango de fechas (bitacora.service)
EXPLAIN SELECT idBitacora FROM bitacora WHERE fechaB >= '2026-01-01' AND fechaB <= '2026-01-31';
-- Unión de facturas con sus seguros (listado de facturas)
EXPLAIN SELECT f.idFactura, COUNT(s.idSeguro) FROM facturas f LEFT JOIN seguros s ON s.idFacturaSeg = f.idFactura GROUP BY f.idFactura;
-- Búsqueda de código postal por sus primeros dígitos (codigo-postal.service: buscar)
EXPLAIN SELECT idCodigoPostal, nomCodigoPostal, estadoCP, municipioCP, coloniaCP FROM codigo_postal WHERE nomCodigoPostal LIKE '640%' ORDER BY nomCodigoPostal, coloniaCP LIMIT 100;
