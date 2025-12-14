# 📝 Guía: Cómo Registrar un Usuario

## 🚀 Método 1: Registro desde la Interfaz Web

### Paso 1: Acceder a la Página de Registro

1. **Inicia el servidor de desarrollo:**
   ```bash
   cd hotel-management
   npm run dev
   ```

2. **Abre tu navegador:**
   - Ve a: `http://localhost:3000`
   - Serás redirigido automáticamente a `/login`

3. **Ve a la página de registro:**
   - Haz clic en "Regístrate aquí" en la página de login
   - O ve directamente a: `http://localhost:3000/register`

### Paso 2: Completar el Formulario

La página de registro tiene 3 campos:

1. **Nombre completo** (requerido)
   - Ejemplo: "Juan Pérez"
   - Se guardará en la base de datos

2. **Email** (requerido)
   - Ejemplo: "juan@example.com"
   - Debe ser un email válido
   - Se usará para iniciar sesión

3. **Contraseña** (requerido)
   - Mínimo 6 caracteres
   - Se usa para autenticación

### Paso 3: Enviar el Formulario

1. Completa todos los campos
2. Haz clic en "Registrarse"
3. El sistema:
   - Crea la cuenta en Supabase Auth
   - Crea el registro en la tabla `usuarios`
   - Asigna el rol "huesped" por defecto
   - Redirige al login después de 2 segundos

### Paso 4: Iniciar Sesión

1. Después del registro exitoso, serás redirigido a `/login`
2. Ingresa tu email y contraseña
3. Haz clic en "Iniciar sesión"
4. Serás redirigido al dashboard

---

## 🔧 Método 2: Registro Directo desde Supabase (Admin)

Si necesitas crear usuarios directamente desde Supabase:

1. **Ve al Dashboard de Supabase**
   - Abre tu proyecto en [supabase.com](https://supabase.com)
   - Ve a **Authentication** > **Users**

2. **Crear usuario manualmente**
   - Haz clic en "Add user"
   - Ingresa email y contraseña
   - El usuario se creará en `auth.users`

3. **Crear registro en tabla usuarios**
   - Ve a **Table Editor** > **usuarios**
   - Haz clic en "Insert" > "Insert row"
   - Completa:
     - `id`: El UUID del usuario de `auth.users`
     - `email`: El email del usuario
     - `nombre`: Nombre completo
     - `rol`: 'admin', 'recepcionista' o 'huesped'

---

## ⚙️ Configuración Necesaria

### Antes de Registrar Usuarios

Asegúrate de tener:

1. **Variables de entorno configuradas** (`.env.local`):
   ```env
   NEXT_PUBLIC_SUPABASE_URL=tu_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_key
   ```

2. **Tablas creadas en Supabase:**
   - La tabla `usuarios` debe existir
   - Debe tener las políticas RLS configuradas

3. **Políticas RLS para permitir inserción:**
   
   En Supabase SQL Editor, ejecuta:
   ```sql
   -- Permitir que usuarios se inserten a sí mismos
   CREATE POLICY "Users can insert own data" ON usuarios
     FOR INSERT 
     WITH CHECK (auth.uid() = id);

   -- Permitir que usuarios vean sus propios datos
   CREATE POLICY "Users can view own data" ON usuarios
     FOR SELECT 
     USING (auth.uid() = id);
   ```

---

## 🐛 Solución de Problemas

### Error: "new row violates row-level security policy"

**Causa:** Las políticas RLS no permiten la inserción.

**Solución:**
1. Ve a Supabase > SQL Editor
2. Ejecuta la política de inserción mencionada arriba
3. O temporalmente deshabilita RLS para desarrollo:
   ```sql
   ALTER TABLE usuarios DISABLE ROW LEVEL SECURITY;
   ```
   ⚠️ **Solo para desarrollo, no en producción**

### Error: "duplicate key value violates unique constraint"

**Causa:** El email ya existe.

**Solución:**
- Usa un email diferente
- O elimina el usuario existente desde Supabase

### Error: "relation 'usuarios' does not exist"

**Causa:** La tabla no existe.

**Solución:**
1. Ve a Supabase > SQL Editor
2. Ejecuta el script de creación de tablas (ver `CONFIGURACION_COMPLETA.md`)

### El usuario se crea pero no puede iniciar sesión

**Causa:** Puede ser que Supabase requiera confirmación de email.

**Solución:**
1. Ve a Supabase > Authentication > Settings
2. Desactiva "Enable email confirmations" (solo para desarrollo)
3. O verifica tu email si está activado

---

## 📋 Flujo Completo del Registro

```
Usuario llena formulario
    ↓
Clic en "Registrarse"
    ↓
supabase.auth.signUp()
    ↓
Usuario creado en auth.users
    ↓
Insert en tabla usuarios
    ↓
Mensaje de éxito
    ↓
Redirección a /login
    ↓
Usuario puede iniciar sesión
```

---

## 🔐 Roles de Usuario

Al registrarse, los usuarios obtienen el rol **"huesped"** por defecto.

Para cambiar el rol:

1. **Desde Supabase:**
   - Ve a Table Editor > usuarios
   - Edita el registro
   - Cambia el campo `rol`

2. **Desde código (futuro):**
   - Solo usuarios con rol "admin" podrán cambiar roles
   - Se implementará en el dashboard de administración

---

## ✅ Verificar que el Registro Funcionó

1. **En Supabase Dashboard:**
   - Ve a Authentication > Users
   - Deberías ver el nuevo usuario

2. **En la tabla usuarios:**
   - Ve a Table Editor > usuarios
   - Deberías ver el registro con el email y nombre

3. **Iniciando sesión:**
   - Ve a `/login`
   - Ingresa las credenciales
   - Deberías poder acceder al dashboard

---

## 🎯 Ejemplo de Uso

```typescript
// El código de registro está en: app/register/page.tsx

// Proceso:
1. Usuario ingresa: nombre, email, password
2. Se llama a: supabase.auth.signUp()
3. Si es exitoso, se inserta en tabla usuarios
4. Redirección a login
```

---

## 📞 ¿Necesitas Ayuda?

Si tienes problemas:
1. Verifica las variables de entorno
2. Revisa la consola del navegador (F12)
3. Revisa los logs de Supabase
4. Verifica que las tablas y políticas estén creadas

