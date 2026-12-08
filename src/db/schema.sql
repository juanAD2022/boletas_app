-- Esquema de la base de datos de venta de boletas.
-- Se ejecuta en cada arranque: todo es idempotente.

CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT    NOT NULL UNIQUE,
  password_hash TEXT    NOT NULL,
  created_at    TEXT    NOT NULL
);

CREATE TABLE IF NOT EXISTS events (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT    NOT NULL,
  event_date  TEXT    NOT NULL,
  venue       TEXT    NOT NULL,
  image_url   TEXT    NOT NULL,
  price_cents INTEGER NOT NULL CHECK (price_cents > 0)
);

CREATE TABLE IF NOT EXISTS payment_methods (
  code  TEXT PRIMARY KEY,
  label TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sales (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id         INTEGER NOT NULL REFERENCES events(id),
  first_name       TEXT    NOT NULL,
  last_name        TEXT    NOT NULL,
  cedula           TEXT    NOT NULL,
  quantity         INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 3),
  payment_method   TEXT    NOT NULL REFERENCES payment_methods(code),
  unit_price_cents INTEGER NOT NULL,
  total_cents      INTEGER NOT NULL,
  created_at       TEXT    NOT NULL
);

-- El límite de boletas por cédula se consulta con SUM(quantity) filtrado por
-- cédula, así que ese índice es el que sostiene la regla de negocio.
CREATE INDEX IF NOT EXISTS idx_sales_cedula ON sales(cedula);
CREATE INDEX IF NOT EXISTS idx_sales_event  ON sales(event_id);
