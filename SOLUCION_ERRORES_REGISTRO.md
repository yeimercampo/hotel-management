# 🔧 Solución de Errores de Registro

## 🐛 Problemas Comunes y Soluciones

### 1. Error: "Configuración de Supabase no encontrada"

**Síntoma:** El formulario muestra este error al intentar registrarse.

**Causa:** Las variables de entorno no están configuradas.

**Solución:**
1. Crea el archivo `.env.local` en la raíz del proyecto `hotel-management/`
2. Agrega:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=tu_url_de_supabase
   NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_clave_anonima
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```
3. Reinicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```

---

### 2. Error: "Error de permisos. Verifica que las políticas RLS..."

**Síntoma:** El usuario se crea en `auth.users` pero no en la tabla `usuarios`.

**Causa:** Las políticas Row Level Security (RLS) no permiten la inserción.

**Solución:**

1. **Ve a Supabase Dashboard**
   - Abre tu proyecto en [supabase.com](https://supabase.com)
   - Ve a **SQL Editor**

2. **Ejecuta este SQL:**
   ```sql
   -- Permitir que usuarios se inserten a sí mismos
   DROP POLICY IF EXISTS "Users can insert own data" ON usuarios;
   CREATE POLICY "Users can insert own data" ON usuarios
     FOR INSERT 
     WITH CHECK (auth.uid() = id);
   ```

3. **O ejecuta el script completo:**
   - Abre el archivo `supabase-setup.sql`
   - Copia todo el contenido
   - Pégalo en el SQL Editor de Supabase
   - Ejecuta (Run)

---

### 3. Error: "relation 'usuarios' does not exist"

**Síntoma:** Error que indica que la tabla no existe.

**Causa:** Las tablas no se han creado en Supabase.

**Solución:**

1. **Ve a Supabase > SQL Editor**
2. **Ejecuta el script completo `supabase-setup.sql`**
   - Este script crea todas las tablas necesarias
   - Configura las políticas RLS
   - Crea los triggers automáticos
   - Configura los índices

---

### 4. El usuario se crea pero no puede iniciar sesión

**Síntoma:** El registro parece exitoso, pero al intentar iniciar sesión falla.

**Causa:** Supabase puede requerir confirmación de email.

**Solución:**

1. **Desactivar confirmación de email (solo para desarrollo):**
   - Ve a Supabase > Authentication > Settings
   - Desactiva "Enable email confirmations"
   - Guarda los cambios

2. **O verifica tu email:**
   - Revisa tu bandeja de entrada
   - Haz clic en el enlace de confirmación

---

### 5. Error: "duplicate key value violates unique constraint"

**Síntoma:** Error al intentar registrar un email que ya existe.

**Causa:** El email ya está registrado.

**Solución:**
- Usa un email diferente
- O elimina el usuario existente desde Supabase:
  - Ve a Authentication > Users
  - Encuentra el usuario
  - Elimínalo

---

### 6. El trigger no funciona

**Síntoma:** El usuario se crea en `auth.users` pero no aparece en la tabla `usuarios`.

**Causa:** El trigger automático no está configurado o falló.

**Solución:**

1. **Verifica que el trigger existe:**
   ```sql
   SELECT * FROM pg_trigger WHERE tgname = 'on_auth_user_created';
   ```

2. **Si no existe, créalo:**
   ```sql
   -- Función para crear registro en usuarios automáticamente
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

   -- Trigger para crear usuario automáticamente
   DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
   CREATE TRIGGER on_auth_user_created
     AFTER INSERT ON auth.users
     FOR EACH ROW
     EXECUTE FUNCTION public.handle_new_user();
   ```

---

## 🔍 Cómo Diagnosticar el Problema

### Paso 1: Revisar la Consola del Navegador

1. Abre las herramientas de desarrollador (F12)
2. Ve a la pestaña **Console**
3. Intenta registrar un usuario
4. Revisa los mensajes de error o logs

### Paso 2: Verificar en Supabase

1. **Authentication > Users:**
   - ¿Se creó el usuario aquí?
   - Si NO: El problema está en `signUp()`
   - Si SÍ: Continúa al paso 3

2. **Table Editor > usuarios:**
   - ¿Existe el registro con el mismo ID?
   - Si NO: El problema está en la inserción o el trigger
   - Si SÍ: El registro funcionó correctamente

### Paso 3: Verificar Variables de Entorno

1. Abre `.env.local`
2. Verifica que las URLs y keys sean correctas
3. Reinicia el servidor después de cambios

### Paso 4: Verificar Políticas RLS

1. Ve a Supabase > Authentication > Policies
2. Verifica que exista la política:
   - "Users can insert own data" en la tabla `usuarios`

---

## ✅ Checklist de Verificación

Antes de intentar registrar un usuario, verifica:

- [ ] Archivo `.env.local` existe y tiene las variables correctas
- [ ] Servidor de desarrollo está corriendo (`npm run dev`)
- [ ] Tabla `usuarios` existe en Supabase
- [ ] Políticas RLS están configuradas
- [ ] Trigger `on_auth_user_created` existe
- [ ] Confirmación de email está desactivada (para desarrollo)

---

## 🚀 Solución Rápida (Todo en Uno)

Si nada funciona, ejecuta esto en Supabase SQL Editor:

```sql
-- 1. Crear tabla si no existe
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

-- 3. Política de inserción
DROP POLICY IF EXISTS "Users can insert own data" ON usuarios;
CREATE POLICY "Users can insert own data" ON usuarios
  FOR INSERT 
  WITH CHECK (auth.uid() = id);

-- 4. Política de lectura
DROP POLICY IF EXISTS "Users can view own data" ON usuarios;
CREATE POLICY "Users can view own data" ON usuarios
  FOR SELECT 
  USING (auth.uid() = id);

-- 5. Trigger automático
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

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
```

---

## 📞 Si Aún No Funciona

1. **Revisa los logs detallados:**
   - Abre la consola del navegador (F12)
   - Intenta registrar
   - Copia los mensajes de error

2. **Verifica la conexión a Supabase:**
   - Ve a Supabase Dashboard
   - Verifica que el proyecto esté activo
   - Revisa los logs en Supabase > Logs

3. **Prueba crear un usuario manualmente:**
   - Ve a Supabase > Authentication > Users
   - Crea un usuario manualmente
   - Luego crea el registro en la tabla usuarios
   - Si esto funciona, el problema está en el código de registro

---

## 🎯 Mensajes de Error Mejorados

El código ahora muestra mensajes de error más claros:

- ✅ "Configuración de Supabase no encontrada" → Falta `.env.local`
- ✅ "Error de permisos..." → Problema con RLS
- ✅ "relation 'usuarios' does not exist" → Falta crear tablas
- ✅ "duplicate key..." → Email ya existe

Cada error incluye sugerencias de solución.

