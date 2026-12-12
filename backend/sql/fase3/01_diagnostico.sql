-- =====================================================================================================================
-- FASE 3 · DIAGNOSTICO DE LA BASE (SOLO LECTURA: SELECT, EXPLAIN E information_schema; NO MODIFICA NADA)
-- Ejecutar sobre una COPIA de producción (o en producción, fuera de horario: solo lee).
--   mysql -u USUARIO -p NOMBRE_BASE < 01_diagnostico.sql > diagnostico.txt
-- Comparte el resultado (diagnostico.txt) para decidir los pasos de BD-09, BD-10, BD-11 y BD-12.
-- =====================================================================================================================

SELECT VERSION() AS version_servidor;  -- Si dice MariaDB, conviene TIPO_DB=mariadb en el .env del backend (BD-08)

-- 1. VOLUMEN DE LAS TABLAS PRINCIPALES (PARA SABER SI LOS INDICES SE NOTARAN)
SELECT TABLE_NAME AS tabla, TABLE_ROWS AS filas_aprox, ROUND((DATA_LENGTH + INDEX_LENGTH) / 1024 / 1024, 1) AS mb
FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() ORDER BY TABLE_ROWS DESC LIMIT 20;

-- 2. INDICES QUE YA EXISTEN
SELECT TABLE_NAME AS tabla, INDEX_NAME AS indice, GROUP_CONCAT(COLUMN_NAME ORDER BY SEQ_IN_INDEX) AS columnas, MAX(NON_UNIQUE) = 0 AS unico
FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND INDEX_NAME <> 'PRIMARY'
GROUP BY TABLE_NAME, INDEX_NAME ORDER BY TABLE_NAME;

-- 3. BD-12: FOLIOS DE COTIZACION REPETIDOS (DEBE SALIR VACIO ANTES DE CREAR UQ_cotizaciones_folio)
SELECT folioCot, COUNT(*) AS veces, GROUP_CONCAT(idCotizacion) AS ids FROM cotizaciones GROUP BY folioCot HAVING COUNT(*) > 1;

-- 4. BD-09: REFERENCIAS ROTAS EN LAS RELACIONES CRITICAS (DEBEN SALIR EN 0 ANTES DE AGREGAR LLAVES FORANEAS)
SELECT 'facturas_pagos.idFacturaFP sin factura' AS revision, COUNT(*) AS filas FROM facturas_pagos fp LEFT JOIN facturas f ON f.idFactura = fp.idFacturaFP WHERE f.idFactura IS NULL
UNION ALL
SELECT 'facturas_pagos.idComplementoPagoFP sin complemento (0 = sin complemento)', COUNT(*) FROM facturas_pagos fp LEFT JOIN facturas f ON f.idFactura = fp.idComplementoPagoFP WHERE fp.idComplementoPagoFP > 0 AND f.idFactura IS NULL
UNION ALL
SELECT 'factura_conceptos.idFacturaFC sin factura', COUNT(*) FROM factura_conceptos fc LEFT JOIN facturas f ON f.idFactura = fc.idFacturaFC WHERE f.idFactura IS NULL
UNION ALL
SELECT 'domicilio_cliente.idClienteDC sin cliente', COUNT(*) FROM domicilio_cliente d LEFT JOIN clientes c ON c.idCliente = d.idClienteDC WHERE c.idCliente IS NULL
UNION ALL
SELECT 'seguros.idClienteSeg sin cliente', COUNT(*) FROM seguros s LEFT JOIN clientes c ON c.idCliente = s.idClienteSeg WHERE s.idClienteSeg IS NOT NULL AND s.idClienteSeg > 0 AND c.idCliente IS NULL
UNION ALL
SELECT 'seguros.idFacturaSeg sin factura', COUNT(*) FROM seguros s LEFT JOIN facturas f ON f.idFactura = s.idFacturaSeg WHERE s.idFacturaSeg IS NOT NULL AND s.idFacturaSeg > 0 AND f.idFactura IS NULL
UNION ALL
SELECT 'seguros con idClienteSeg = 0 (0 usado como "sin relación")', COUNT(*) FROM seguros WHERE idClienteSeg = 0;

-- 5. BD-11: COLUMNAS EN PUNTO FLOTANTE (CANDIDATAS A DECIMAL)
SELECT TABLE_NAME AS tabla, COLUMN_NAME AS columna, COLUMN_TYPE AS tipo, IS_NULLABLE AS acepta_null, COLUMN_DEFAULT AS por_omision
FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND DATA_TYPE IN ('float', 'double') ORDER BY TABLE_NAME, COLUMN_NAME;

-- 5b. GENERA (NO EJECUTA) UNA CONSULTA QUE CUENTA, POR COLUMNA, CUANTOS VALORES TIENEN MAS DE 2 DECIMALES Y EL MAXIMO.
--     Copia el texto de la columna "consulta" y ejecútalo aparte; sirve para elegir la precisión de cada DECIMAL.
SELECT GROUP_CONCAT(CONCAT(
  'SELECT ''', TABLE_NAME, '.', COLUMN_NAME, ''' AS columna, MAX(ABS(`', COLUMN_NAME, '`)) AS maximo, ',
  'SUM(ROUND(`', COLUMN_NAME, '`, 2) <> `', COLUMN_NAME, '`) AS con_mas_de_2_decimales FROM `', TABLE_NAME, '`')
  SEPARATOR ' UNION ALL ') AS consulta
FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND DATA_TYPE IN ('float', 'double');

-- 6. BD-13: TABLAS SIN ENTIDAD EN EL CODIGO (comisiones Y rango_comision EN LA BASE LOCAL). REVISA SI TIENEN DATOS
SELECT 'comisiones' AS tabla, COUNT(*) AS filas FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'comisiones'
UNION ALL
SELECT 'rango_comision', COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'rango_comision';
