-- ============================================
-- Script Rápido para Solucionar Registro
-- Ejecuta esto en Supabase SQL Editor
-- ============================================

-- 1. Asegurar que la tabla existe
CREATE TABLE IF NOT EXISTS usuarios (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  nombre TEXT NOT NULL,
  rol TEXT NOT NULL DEFAULT 'huesped' CHECK (rol IN ('admin', 'recepcionista', 'huesped')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Habilitar RLS
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;

-- 3. Eliminar políticas existentes (si las hay)
DROP POLICY IF EXISTS "Users can insert own data" ON usuarios;
DROP POLICY IF EXISTS "Users can view own data" ON usuarios;
DROP POLICY IF EXISTS "Users can update own data" ON usuarios;

-- 4. Crear políticas necesarias
CREATE POLICY "Users can insert own data" ON usuarios
  FOR INSERT 
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can view own data" ON usuarios
  FOR SELECT 
  USING (auth.uid() = id);

CREATE POLICY "Users can update own data" ON usuarios
  FOR UPDATE 
  USING (auth.uid() = id);

-- 5. Función para crear usuario automáticamente
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER 
SECURITY DEFINER
SET search_path = public
AS $$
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
$$ LANGUAGE plpgsql;

-- 6. Eliminar trigger existente (si existe)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- 7. Crear trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- Verificación (opcional)
-- ============================================

-- Verificar que el trigger existe
SELECT 
  tgname as trigger_name,
  tgrelid::regclass as table_name
FROM pg_trigger 
WHERE tgname = 'on_auth_user_created';

-- Verificar políticas
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual
FROM pg_policies 
WHERE tablename = 'usuarios';

