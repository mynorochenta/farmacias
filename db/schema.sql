-- Esquema de la base de datos de Farmacias Galeno.
-- Se puede ejecutar varias veces: borra las tablas y las vuelve a crear.

-- unaccent permite buscar "lopez" y encontrar "López"
CREATE EXTENSION IF NOT EXISTS unaccent;

DROP TABLE IF EXISTS facturas;
DROP TABLE IF EXISTS usuarios;

CREATE TABLE usuarios (
  id             SERIAL PRIMARY KEY,
  nombre         VARCHAR(100) NOT NULL,
  usuario        VARCHAR(50)  NOT NULL UNIQUE,
  password_hash  VARCHAR(100) NOT NULL,
  rol            VARCHAR(20)  NOT NULL CHECK (rol IN ('admin', 'cajero')),
  activo         BOOLEAN      NOT NULL DEFAULT TRUE,
  creado_en      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE facturas (
  id              SERIAL PRIMARY KEY,
  serie           VARCHAR(10)   NOT NULL,
  numero          BIGINT        NOT NULL CHECK (numero > 0),
  fecha           DATE          NOT NULL,
  nit_cliente     VARCHAR(20)   NOT NULL,
  nombre_cliente  VARCHAR(150)  NOT NULL,
  total           NUMERIC(12,2) NOT NULL CHECK (total > 0),
  creado_por      INTEGER       REFERENCES usuarios(id),
  creado_en       TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  actualizado_en  TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  -- No pueden existir dos facturas con la misma serie y número
  CONSTRAINT facturas_serie_numero_unico UNIQUE (serie, numero)
);
