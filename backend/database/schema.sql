-- Base de datos del portal gerencial (MySQL 8). Contiene únicamente datos dummy.
--
-- [REAL]     tabla o columna que aparece en el reporte técnico o en las capturas de MySQL Workbench.
-- [SUPUESTO] la tabla existe en la base de la empresa, pero sus columnas no se ven completas en las
--            capturas; las columnas marcadas se definieron para este portal.
-- [AUXILIAR] tabla nueva (prefijo rep_ o dashboard_). Cubre lo que el asesor industrial aún no define
--            y no modifica las tablas existentes.

-- ---------------------------------------------------------------- Usuarios y empresa

-- [REAL] columnas; [AUXILIAR] los perfiles 3, 4 y 5 (gerentes)
CREATE TABLE main_perfil (
  id_perfil INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  perfil VARCHAR(100) NOT NULL,
  tipo VARCHAR(50) NOT NULL
);

-- [SUPUESTO]
CREATE TABLE main_empresa (
  id_empresa INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(200) NOT NULL,
  activo TINYINT(1) DEFAULT 1
);

-- [REAL] contrasena pasa de VARCHAR(8) a VARCHAR(60): un hash bcrypt mide 60 caracteres.
-- Workbench muestra cortados acceso_portal_..., permiso_autoriz... y permiso_paga_d...: el final del nombre es [SUPUESTO]
CREATE TABLE main_usuario (
  id_usuario INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  fecha_creacion DATETIME NULL,
  usuario VARCHAR(20) NOT NULL,
  contrasena VARCHAR(60) NOT NULL,
  id_perfil INT NOT NULL,
  id_personal INT NULL,
  acceso_movil INT DEFAULT 1,
  tipo_permiso ENUM('permitir','denegar') NULL,
  permisos TEXT NULL,
  permiso_edo_res INT NULL,
  gestion_usuario INT NOT NULL,
  acceso_portal_gerencial INT DEFAULT 0,
  permiso_autorizar TINYINT(1) DEFAULT 0,
  permiso_paga_directo TINYINT(1) DEFAULT 0,
  activo TINYINT(1) DEFAULT 1,
  nombre_completo VARCHAR(255) NOT NULL,
  correo_electronico VARCHAR(255) NOT NULL,
  permison_json JSON NULL,
  puesto VARCHAR(255) NULL,
  UNIQUE KEY uk_usuario (usuario),
  CONSTRAINT fk_usuario_perfil FOREIGN KEY (id_perfil) REFERENCES main_perfil (id_perfil)
);

-- [SUPUESTO]
CREATE TABLE main_usuario_empresa (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT NOT NULL,
  id_empresa INT NOT NULL,
  CONSTRAINT fk_ue_usuario FOREIGN KEY (id_usuario) REFERENCES main_usuario (id_usuario),
  CONSTRAINT fk_ue_empresa FOREIGN KEY (id_empresa) REFERENCES main_empresa (id_empresa)
);

-- [REAL] los tipos anteriores a ccp_codigo_postal son [SUPUESTO]: las capturas solo muestran los nombres
CREATE TABLE main_personal (
  id_personal INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  cons INT NULL,
  tipo VARCHAR(50) NULL,
  fecha_creacion DATETIME NULL,
  codigo_personal VARCHAR(50) NULL,
  folio_telmex VARCHAR(50) NULL,
  nombre VARCHAR(100) NOT NULL,
  apaterno VARCHAR(100) NULL,
  amaterno VARCHAR(100) NULL,
  telefono VARCHAR(20) NULL,
  movil VARCHAR(20) NULL,
  correo_electronico VARCHAR(255) NULL,
  curp VARCHAR(18) NULL,
  rfc VARCHAR(13) NULL,
  nss VARCHAR(20) NULL,
  sexo VARCHAR(10) NULL,
  infonavit VARCHAR(50) NULL,
  tipo_infonavit VARCHAR(50) NULL,
  factor_infonavit DOUBLE NULL,
  aplicacion_infonavit DATE NULL,
  termino_infonavit DATE NULL,
  calle VARCHAR(200) NULL,
  colonia VARCHAR(200) NULL,
  cp VARCHAR(10) NULL,
  num_int VARCHAR(20) NULL,
  num_ext VARCHAR(20) NULL,
  ciudad VARCHAR(100) NULL,
  id_ciudad INT NULL,
  localidad VARCHAR(100) NULL,
  fecha_nacimiento DATE NULL,
  estado_civil VARCHAR(30) NULL,
  grupo_sanguineo VARCHAR(10) NULL,
  fecha_registro DATETIME NULL,
  url_imagen TEXT NULL,
  imagen TEXT NULL,
  activo VARCHAR(2) DEFAULT 'Si',
  id_empresa INT NULL,
  id_puesto INT NULL,
  permisionario INT NULL,
  id_permisionario INT NULL,
  ccp_licencia VARCHAR(50) NULL,
  ccp_licencia_vigencia DATE NULL,
  ccp_pais INT NULL,
  ccp_municipio INT NULL,
  ccp_localidad INT NULL,
  ccp_estado INT NULL,
  ccp_colonia INT NULL,
  ccp_codigo_postal INT NULL,
  id_estado INT NULL,
  usuario_ingresa VARCHAR(100) NULL,
  fecha_usuario_ingresa DATETIME NULL,
  usuario_edita VARCHAR(100) NULL,
  fecha_usuario_editar DATETIME NULL,
  usuario_borra VARCHAR(100) NULL,
  fecha_usuario_borra DATETIME NULL
);

-- ---------------------------------------------------------------- Flotilla y viajes

-- [REAL]
CREATE TABLE fleet_economicos (
  id_economico INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  no_economico VARCHAR(50) NOT NULL,
  modelo VARCHAR(250) NULL,
  no_serie VARCHAR(50) NULL,
  clasificacion ENUM('Camioneta','Tractocamion','Dolly','Caja seca','Torton') NOT NULL,
  placas VARCHAR(20) NULL,
  activo TINYINT(1) DEFAULT 1,
  usuario_ingresa VARCHAR(100) NULL,
  fecha_usuario_ingresa DATETIME NULL,
  usuario_edita VARCHAR(100) NULL,
  fecha_usuario_editar DATETIME NULL,
  usuario_borra VARCHAR(100) NULL,
  fecha_usuario_borra DATETIME NULL,
  UNIQUE KEY uk_no_economico (no_economico)
);

-- [AUXILIAR] ciudades de origen y destino con su región
CREATE TABLE rep_destinos (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  ciudad VARCHAR(100) NOT NULL,
  region ENUM('Norte','Sur','Este','Oeste') NULL,
  latitud DOUBLE NOT NULL,
  longitud DOUBLE NOT NULL
);

-- [REAL] id_origen e id_destino apuntan aquí a rep_destinos
CREATE TABLE tra_rutas (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  ruta VARCHAR(255) NOT NULL,
  id_origen INT NOT NULL,
  id_destino INT NOT NULL,
  distancia_rec FLOAT NOT NULL,
  activo TINYINT DEFAULT 1,
  usuario_ingresa VARCHAR(100) NULL,
  fecha_usuario_ingresa DATETIME NULL,
  usuario_edita VARCHAR(100) NULL,
  fecha_usuario_editar DATETIME NULL,
  usuario_borra VARCHAR(100) NULL,
  fecha_usuario_borra DATETIME NULL,
  recoger_en TEXT NULL,
  entregar_en TEXT NULL,
  CONSTRAINT fk_ruta_origen FOREIGN KEY (id_origen) REFERENCES rep_destinos (id),
  CONSTRAINT fk_ruta_destino FOREIGN KEY (id_destino) REFERENCES rep_destinos (id)
);

-- [SUPUESTO] un registro por viaje
CREATE TABLE fleet_viajes (
  id_viaje INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  folio VARCHAR(20) NOT NULL,
  id_ruta INT NOT NULL,
  id_economico INT NOT NULL,
  id_operador INT NULL,
  tipo_servicio VARCHAR(100) NOT NULL,
  fecha_salida DATETIME NOT NULL,
  fecha_llegada_estimada DATETIME NOT NULL,
  estatus ENUM('Programado','En curso','Completado') NOT NULL,
  usuario_borra VARCHAR(100) NULL,
  KEY idx_viajes_salida (fecha_salida),
  CONSTRAINT fk_viaje_ruta FOREIGN KEY (id_ruta) REFERENCES tra_rutas (id),
  CONSTRAINT fk_viaje_economico FOREIGN KEY (id_economico) REFERENCES fleet_economicos (id_economico),
  CONSTRAINT fk_viaje_operador FOREIGN KEY (id_operador) REFERENCES main_personal (id_personal)
);

-- [REAL] asignación de unidad y operador por día; id_viaje es [SUPUESTO]
CREATE TABLE fleet_viaje_config (
  id_viaje_config INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  id_viaje INT NULL,
  id_economico INT NOT NULL,
  id_operador INT NULL,
  fecha_viaje DATE NOT NULL,
  origen1 VARCHAR(100) NULL,
  destino1 VARCHAR(100) NULL,
  estatus VARCHAR(30) NOT NULL,
  usuario_ingresa VARCHAR(100) NULL,
  fecha_usuario_ingresa DATETIME NULL,
  usuario_borra VARCHAR(100) NULL,
  fecha_usuario_borra DATETIME NULL,
  KEY idx_config_fecha (fecha_viaje, id_economico),
  CONSTRAINT fk_config_viaje FOREIGN KEY (id_viaje) REFERENCES fleet_viajes (id_viaje),
  CONSTRAINT fk_config_economico FOREIGN KEY (id_economico) REFERENCES fleet_economicos (id_economico),
  CONSTRAINT fk_config_operador FOREIGN KEY (id_operador) REFERENCES main_personal (id_personal)
);

-- ---------------------------------------------------------------- Taller

-- [SUPUESTO] catálogo al que apunta mtto_ordenes_servicio.id_razon_reparacion
CREATE TABLE mtto_razon_reparacion (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  razon VARCHAR(100) NOT NULL
);

-- [REAL] los valores de los ENUM son [SUPUESTO]
CREATE TABLE mtto_ordenes_servicio (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  id_razon_reparacion INT NOT NULL,
  fecha_orden DATETIME NOT NULL,
  tipo ENUM('Correctivo','Preventivo') NOT NULL,
  id_servicio INT NULL,
  tipo_taller ENUM('Interno','Externo') NULL,
  fecha_ingreso DATETIME NOT NULL,
  fecha_estimada_entrega DATETIME NOT NULL,
  id_persona_recibe INT NOT NULL,
  id_persona_entrega INT NOT NULL,
  id_unidad INT NOT NULL,
  no_orden VARCHAR(20) NULL,
  kms_entrada DOUBLE NOT NULL,
  horas_motor DOUBLE NULL,
  nivel_combustible DOUBLE NOT NULL,
  observaciones TEXT NULL,
  id_supervisor INT NOT NULL,
  activo TINYINT(1) DEFAULT 1,
  id_proveedor INT NULL,
  no_factura VARCHAR(50) NULL,
  estatus ENUM('Abierta','En proceso','Cerrada') NULL,
  fecha_cierre DATETIME NULL,
  CONSTRAINT fk_orden_razon FOREIGN KEY (id_razon_reparacion) REFERENCES mtto_razon_reparacion (id),
  CONSTRAINT fk_orden_unidad FOREIGN KEY (id_unidad) REFERENCES fleet_economicos (id_economico)
);

-- ---------------------------------------------------------------- Otras tablas del diagrama de la base
-- [REAL] columnas leídas del diagrama de MySQL Workbench. Son [SUPUESTO] los valores de los ENUM y el
-- final de los nombres que el diagrama corta. El portal todavía no consulta estas tablas.

CREATE TABLE mtto_areas (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  area VARCHAR(255) NOT NULL,
  activo TINYINT(1) DEFAULT 1
);

CREATE TABLE mtto_ordenes_servicio_detalle (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  id_orden_servicio INT NOT NULL,
  id_actividad INT NOT NULL,
  fecha_inicio DATETIME NOT NULL,
  fecha_termino DATETIME NULL,
  fecha_real_inicio DATETIME NULL,
  fecha_real_termino DATETIME NULL,
  taller_tipo ENUM('Interno','Externo') NULL,
  avance INT NULL,
  terminado TINYINT NULL,
  activo TINYINT(1) DEFAULT 1,
  responsable INT NULL,
  url_evidencia TEXT NULL
);

CREATE TABLE mtto_reporte_fallas (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  economico VARCHAR(255) NOT NULL,
  fecha DATETIME NOT NULL,
  usuario_ingresa VARCHAR(50) NOT NULL,
  fecha_usuario_ingresa DATE NOT NULL,
  id_tipo_falla VARCHAR(255) NULL,
  url_imagen TEXT NULL,
  estatus ENUM('Pendiente','En proceso','Atendido') NULL,
  proveedor VARCHAR(255) NULL,
  factura VARCHAR(255) NULL,
  activo TINYINT(1) DEFAULT 1
);

CREATE TABLE mtto_control_combustible (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  fecha DATE NOT NULL,
  folio VARCHAR(100) NOT NULL,
  estatus ENUM('Activo','Cancelado') NOT NULL,
  cantidad DOUBLE NOT NULL,
  tipo ENUM('Diesel','Gasolina') NOT NULL,
  id_proveedor INT NOT NULL,
  tipo_carga ENUM('Interna','Externa') NOT NULL,
  precio DOUBLE NOT NULL,
  subtotal DOUBLE NOT NULL,
  iva DOUBLE NOT NULL,
  ieps DOUBLE NOT NULL,
  total DOUBLE NOT NULL,
  observaciones TEXT NULL,
  id_viaje INT NULL,
  id_unidad INT NULL,
  usuario_ingresa VARCHAR(100) NOT NULL,
  fecha_usuario_ingresa DATETIME NOT NULL,
  usuario_modifica VARCHAR(100) NULL,
  fecha_usuario_modifica DATETIME NULL,
  usuario_cancela VARCHAR(100) NULL,
  fecha_usuario_cancela DATETIME NULL
);

-- El diagrama indica que hay más columnas ("more..."), pero no las muestra
CREATE TABLE main_proveedor (
  id_proveedor INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(250) NOT NULL,
  rfc VARCHAR(13) NULL,
  calle VARCHAR(30) NULL,
  colonia VARCHAR(30) NULL,
  no_int VARCHAR(10) NULL,
  no_ext VARCHAR(10) NULL,
  cp VARCHAR(5) NULL,
  logo LONGBLOB NULL,
  id_estado INT NULL,
  ciudad VARCHAR(50) NULL,
  correo VARCHAR(100) NULL,
  web TINYTEXT NULL,
  telefono_1 VARCHAR(20) NULL,
  telefono_2 VARCHAR(20) NULL,
  telefono_3 VARCHAR(255) NULL,
  extension VARCHAR(255) NULL,
  comentarios VARCHAR(255) NULL,
  dias_credito INT NULL,
  id_cuenta_contable INT NULL,
  ccp_pais INT NOT NULL,
  ccp_estado INT NOT NULL,
  ccp_municipio INT NOT NULL,
  ccp_localidad INT NOT NULL,
  ccp_colonia INT NOT NULL,
  ccp_codigo_postal INT NOT NULL,
  activo TINYINT(1) DEFAULT 1,
  transporte_propio TINYINT(1) NULL,
  localidad VARCHAR(255) NULL,
  tipo ENUM('Combustible','Refacciones','Taller') NULL
);

CREATE TABLE main_documentos (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  documento VARCHAR(255) NOT NULL,
  tiene_vigencia TINYINT(1) NOT NULL,
  dias_vigencia INT NULL,
  aplica_para VARCHAR(255) NULL,
  activo TINYINT(1) DEFAULT 1
);

CREATE TABLE main_contratista (
  id_contratista INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  contratista VARCHAR(100) NOT NULL,
  telefono VARCHAR(20) NULL,
  nombre_contacto VARCHAR(150) NULL,
  activo INT DEFAULT 1
);

CREATE TABLE alm_almacen (
  id_almacen INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  id_empresa INT NULL,
  almacen VARCHAR(50) NOT NULL,
  tipo VARCHAR(100) NULL,
  ubicacion TEXT NULL,
  activo INT DEFAULT 1
);

CREATE TABLE alm_seccion_almacen (
  id_seccion INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  id_almacen INT NOT NULL,
  seccion VARCHAR(100) NOT NULL,
  CONSTRAINT fk_seccion_almacen FOREIGN KEY (id_almacen) REFERENCES alm_almacen (id_almacen)
);

CREATE TABLE tra_liquidaciones (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  id_personal INT NOT NULL,
  fecha DATE NOT NULL,
  estatus ENUM('Pendiente','Pagada') NULL,
  activo TINYINT(1) DEFAULT 1
);

CREATE TABLE tra_liquidaciones_detalle (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  id_liquidacion INT NOT NULL,
  id_viaje INT NULL,
  id_concepto INT NOT NULL,
  cantidad DOUBLE NOT NULL,
  monto DOUBLE NOT NULL,
  iva DOUBLE NOT NULL,
  total DOUBLE NOT NULL,
  activo TINYINT(1) DEFAULT 1
);

CREATE TABLE rh_salario (
  id_salario INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  fecha DATETIME NULL,
  fecha_aplicacion DATE NOT NULL,
  id_empresa INT NULL,
  clave VARCHAR(20) NOT NULL,
  nombre VARCHAR(50) NOT NULL,
  salario DOUBLE NOT NULL,
  salario_integrado DOUBLE NOT NULL,
  tipo_salario ENUM('Fijo','Variable') NULL,
  activo INT DEFAULT 1
);

CREATE TABLE cxp_pagos_recepcion (
  id_pago_recepcion INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  no_recepcion VARCHAR(50) NOT NULL,
  id_proveedor INT NOT NULL,
  fecha_pago DATETIME NOT NULL,
  id_forma_pago INT NOT NULL,
  importe_pago DOUBLE NOT NULL,
  referencia VARCHAR(100) NULL,
  comentarios TEXT NULL,
  es_anticipo INT NULL,
  id_recepcion_gastos INT NULL
);

-- ---------------------------------------------------------------- Tablas auxiliares de los indicadores

CREATE TABLE rep_detenciones (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  id_economico INT NOT NULL,
  motivo VARCHAR(100) NOT NULL,
  fecha_inicio DATETIME NOT NULL,
  fecha_fin DATETIME NULL,
  CONSTRAINT fk_detencion_economico FOREIGN KEY (id_economico) REFERENCES fleet_economicos (id_economico)
);

CREATE TABLE rep_ingresos (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  id_viaje INT NOT NULL,
  fecha DATE NOT NULL,
  importe DECIMAL(12,2) NOT NULL,
  KEY idx_ingresos_fecha (fecha),
  CONSTRAINT fk_ingreso_viaje FOREIGN KEY (id_viaje) REFERENCES fleet_viajes (id_viaje)
);

CREATE TABLE rep_egresos (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  id_economico INT NOT NULL,
  fecha DATE NOT NULL,
  categoria VARCHAR(50) NOT NULL,
  importe DECIMAL(12,2) NOT NULL,
  KEY idx_egresos_fecha (fecha),
  CONSTRAINT fk_egreso_economico FOREIGN KEY (id_economico) REFERENCES fleet_economicos (id_economico)
);

CREATE TABLE rep_viajes_programados (
  mes CHAR(7) NOT NULL PRIMARY KEY,
  programados INT NOT NULL
);

CREATE TABLE rep_mantenimientos (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  id_economico INT NOT NULL,
  tipo VARCHAR(100) NOT NULL,
  fecha_programada DATE NOT NULL,
  estatus ENUM('Programado','Realizado','Cancelado') NOT NULL,
  CONSTRAINT fk_mantenimiento_economico FOREIGN KEY (id_economico) REFERENCES fleet_economicos (id_economico)
);

CREATE TABLE rep_documentos (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  id_economico INT NOT NULL,
  documento VARCHAR(100) NOT NULL,
  fecha_vencimiento DATE NOT NULL,
  CONSTRAINT fk_documento_economico FOREIGN KEY (id_economico) REFERENCES fleet_economicos (id_economico)
);

CREATE TABLE rep_ubicaciones (
  id_economico INT NOT NULL PRIMARY KEY,
  latitud DOUBLE NOT NULL,
  longitud DOUBLE NOT NULL,
  distancia_km DOUBLE NOT NULL,
  horas_recorrido DOUBLE NOT NULL,
  fecha_reporte DATETIME NOT NULL,
  CONSTRAINT fk_ubicacion_economico FOREIGN KEY (id_economico) REFERENCES fleet_economicos (id_economico)
);

-- ---------------------------------------------------------------- Vistas configurables y auditoría

-- [REAL] vista personalizada de cada usuario
CREATE TABLE dashboard_config (
  id_config INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT NOT NULL,
  columnas_visibles JSON NOT NULL,
  graficas_visibles JSON NOT NULL,
  layout_dashboard JSON NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  activo TINYINT(1) DEFAULT 1,
  UNIQUE KEY uk_config_usuario (id_usuario),
  CONSTRAINT fk_config_usuario FOREIGN KEY (id_usuario) REFERENCES main_usuario (id_usuario)
);

-- [AUXILIAR] vista predeterminada de cada perfil
CREATE TABLE dashboard_config_perfil (
  id_perfil INT NOT NULL PRIMARY KEY,
  columnas_visibles JSON NOT NULL,
  graficas_visibles JSON NOT NULL,
  layout_dashboard JSON NOT NULL,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_config_perfil FOREIGN KEY (id_perfil) REFERENCES main_perfil (id_perfil)
);

-- [SUPUESTO] RULES.md la menciona como audit_logs
CREATE TABLE audit_logs (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT NULL,
  accion VARCHAR(50) NOT NULL,
  entidad VARCHAR(50) NOT NULL,
  id_entidad INT NULL,
  datos_anteriores JSON NULL,
  datos_nuevos JSON NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
