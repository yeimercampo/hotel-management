-- ============================================
-- Script de Configuración de Supabase
-- Para el Sistema de Gestión Hotelera
-- ============================================

-- 1. Crear tabla de usuarios
CREATE TABLE IF NOT EXISTS usuarios (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  nombre TEXT NOT NULL,
  rol TEXT NOT NULL DEFAULT 'huesped' CHECK (rol IN ('admin', 'recepcionista', 'huesped')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Crear tabla de habitaciones
CREATE TABLE IF NOT EXISTS habitaciones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  numero TEXT NOT NULL UNIQUE,
  tipo TEXT NOT NULL CHECK (tipo IN ('individual', 'doble', 'suite', 'familiar')),
  capacidad INTEGER NOT NULL,
  precio_noche DECIMAL(10,2) NOT NULL,
  estado TEXT NOT NULL DEFAULT 'disponible' CHECK (estado IN ('disponible', 'ocupada', 'mantenimiento', 'reservada')),
  descripcion TEXT,
  servicios TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Crear tabla de reservas
CREATE TABLE IF NOT EXISTS reservas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  huesped_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  habitacion_id UUID NOT NULL REFERENCES habitaciones(id) ON DELETE CASCADE,
  fecha_entrada DATE NOT NULL,
  fecha_salida DATE NOT NULL,
  numero_huespedes INTEGER NOT NULL,
  estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'confirmada', 'cancelada', 'completada')),
  precio_total DECIMAL(10,2) NOT NULL,
  usuario_creacion_id UUID NOT NULL REFERENCES usuarios(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Crear tabla de pagos
CREATE TABLE IF NOT EXISTS pagos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reserva_id UUID NOT NULL REFERENCES reservas(id) ON DELETE CASCADE,
  monto DECIMAL(10,2) NOT NULL,
  metodo_pago TEXT NOT NULL CHECK (metodo_pago IN ('efectivo', 'tarjeta', 'transferencia')),
  fecha_pago TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'completado', 'cancelado')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Habilitar Row Level Security
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE habitaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE reservas ENABLE ROW LEVEL SECURITY;
ALTER TABLE pagos ENABLE ROW LEVEL SECURITY;

-- 6. Políticas de seguridad para usuarios
CREATE POLICY "Users can view own data" ON usuarios
  FOR SELECT 
  USING (auth.uid() = id);

CREATE POLICY "Users can update own data" ON usuarios
  FOR UPDATE 
  USING (auth.uid() = id);

-- Permitir inserción durante el registro (el usuario se inserta a sí mismo)
CREATE POLICY "Users can insert own data" ON usuarios
  FOR INSERT 
  WITH CHECK (auth.uid() = id);

-- 7. Políticas para habitaciones (públicas para lectura)
CREATE POLICY "Public can view habitaciones" ON habitaciones
  FOR SELECT 
  USING (true);

-- Solo admins pueden modificar habitaciones (se implementará después)
-- CREATE POLICY "Admins can manage habitaciones" ON habitaciones
--   FOR ALL
--   USING (
--     EXISTS (
--       SELECT 1 FROM usuarios 
--       WHERE usuarios.id = auth.uid() 
--       AND usuarios.rol = 'admin'
--     )
--   );

-- 8. Políticas para reservas
CREATE POLICY "Users can view own reservas" ON reservas
  FOR SELECT 
  USING (auth.uid() = huesped_id);

CREATE POLICY "Users can create own reservas" ON reservas
  FOR INSERT 
  WITH CHECK (auth.uid() = huesped_id);

-- 9. Políticas para pagos
CREATE POLICY "Users can view own pagos" ON pagos
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM reservas 
      WHERE reservas.id = pagos.reserva_id 
      AND reservas.huesped_id = auth.uid()
    )
  );

-- 10. Función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 11. Triggers para updated_at
CREATE TRIGGER update_usuarios_updated_at
  BEFORE UPDATE ON usuarios
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_habitaciones_updated_at
  BEFORE UPDATE ON habitaciones
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reservas_updated_at
  BEFORE UPDATE ON reservas
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 12. Función para crear registro en usuarios automáticamente
-- Esta función se ejecuta cuando se crea un usuario en auth.users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.usuarios (id, email, nombre, rol)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'nombre', 'Usuario'),
    'huesped'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 13. Trigger para crear usuario automáticamente
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 14. Índices para mejorar rendimiento
CREATE INDEX IF NOT EXISTS idx_reservas_huesped_id ON reservas(huesped_id);
CREATE INDEX IF NOT EXISTS idx_reservas_habitacion_id ON reservas(habitacion_id);
CREATE INDEX IF NOT EXISTS idx_reservas_fecha_entrada ON reservas(fecha_entrada);
CREATE INDEX IF NOT EXISTS idx_reservas_fecha_salida ON reservas(fecha_salida);
CREATE INDEX IF NOT EXISTS idx_habitaciones_estado ON habitaciones(estado);
CREATE INDEX IF NOT EXISTS idx_pagos_reserva_id ON pagos(reserva_id);

-- ============================================
-- FIN DEL SCRIPT
-- ============================================

