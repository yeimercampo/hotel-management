# ✅ Configuración Completa - Next.js + Supabase

## 🎉 ¡Configuración Completada!

Tu proyecto **hotel-management** está completamente configurado con Next.js y Supabase.

## 📦 Lo que se ha configurado:

### ✅ 1. Cliente Supabase
- **Cliente del navegador**: `lib/supabase/client.ts`
- **Cliente del servidor**: `lib/supabase/server.ts`
- Configurado para trabajar con SSR de Next.js

### ✅ 2. Tipos TypeScript
- **Tipos de base de datos**: `types/database.types.ts`
- **Tipos exportados**: `types/index.ts`
- Incluye tipos para: Usuarios, Habitaciones, Reservas, Pagos

### ✅ 3. Autenticación
- **Login**: `/app/login/page.tsx`
- **Registro**: `/app/register/page.tsx`
- **Dashboard**: `/app/dashboard/page.tsx`
- **Logout**: `/app/auth/logout/route.ts`
- **Middleware**: Protección de rutas

### ✅ 4. Estado Global
- **Zustand Store**: `stores/authStore.ts`
- Gestión de estado de autenticación

### ✅ 5. Utilidades
- **Funciones helper**: `lib/utils.ts`
  - `formatCurrency()` - Formatear moneda
  - `formatDate()` - Formatear fechas
  - `calculateNights()` - Calcular noches

### ✅ 6. Dependencias Instaladas
- `@supabase/ssr` - Para SSR de Next.js
- `clsx` y `tailwind-merge` - Para clases CSS

## 🚀 Próximos Pasos

### 1. Configurar Supabase

1. **Crear cuenta en Supabase**
   - Ve a [supabase.com](https://supabase.com)
   - Crea una cuenta (gratis)
   - Crea un nuevo proyecto

2. **Obtener credenciales**
   - Ve a Settings > API
   - Copia:
     - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
     - **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

3. **Configurar variables de entorno**
   - Crea archivo `.env.local` en la raíz del proyecto
   - Agrega:
     ```env
     NEXT_PUBLIC_SUPABASE_URL=tu_url_aqui
     NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_key_aqui
     NEXT_PUBLIC_APP_URL=http://localhost:3000
     ```

### 2. Crear Tablas en Supabase

Ve al **SQL Editor** en Supabase y ejecuta el siguiente SQL:

```sql
-- Tabla de usuarios
CREATE TABLE usuarios (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  nombre TEXT NOT NULL,
  rol TEXT NOT NULL DEFAULT 'huesped' CHECK (rol IN ('admin', 'recepcionista', 'huesped')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de habitaciones
CREATE TABLE habitaciones (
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

-- Tabla de reservas
CREATE TABLE reservas (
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

-- Tabla de pagos
CREATE TABLE pagos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reserva_id UUID NOT NULL REFERENCES reservas(id) ON DELETE CASCADE,
  monto DECIMAL(10,2) NOT NULL,
  metodo_pago TEXT NOT NULL CHECK (metodo_pago IN ('efectivo', 'tarjeta', 'transferencia')),
  fecha_pago TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'completado', 'cancelado')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilitar Row Level Security
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE habitaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE reservas ENABLE ROW LEVEL SECURITY;
ALTER TABLE pagos ENABLE ROW LEVEL SECURITY;

-- Políticas básicas de seguridad
CREATE POLICY "Users can view own data" ON usuarios
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own data" ON usuarios
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Public can view habitaciones" ON habitaciones
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can view reservas" ON reservas
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Users can view own reservas" ON reservas
  FOR SELECT USING (auth.uid() = huesped_id);
```

### 3. Ejecutar el Proyecto

```bash
cd hotel-management
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000)

## 📁 Estructura Creada

```
hotel-management/
├── app/
│   ├── auth/
│   │   ├── callback/route.ts    # Callback de autenticación
│   │   └── logout/route.ts     # Ruta de logout
│   ├── dashboard/
│   │   └── page.tsx            # Dashboard principal
│   ├── login/
│   │   └── page.tsx            # Página de login
│   ├── register/
│   │   └── page.tsx            # Página de registro
│   ├── layout.tsx              # Layout principal
│   └── page.tsx                # Página inicial (redirige)
├── lib/
│   ├── supabase/
│   │   ├── client.ts           # Cliente del navegador
│   │   └── server.ts           # Cliente del servidor
│   └── utils.ts                # Utilidades
├── stores/
│   └── authStore.ts            # Store de Zustand
├── types/
│   ├── database.types.ts       # Tipos de DB
│   └── index.ts                # Tipos exportados
├── middleware.ts               # Middleware de Next.js
├── .env.example                # Ejemplo de variables
└── README.md                   # Documentación
```

## 🎯 Funcionalidades Implementadas

- ✅ Sistema de autenticación completo
- ✅ Login y registro de usuarios
- ✅ Protección de rutas con middleware
- ✅ Dashboard básico
- ✅ Tipos TypeScript completos
- ✅ Integración con Supabase
- ✅ Store de estado con Zustand

## 🔜 Próximas Funcionalidades a Implementar

- [ ] CRUD de habitaciones
- [ ] CRUD de reservas
- [ ] Sistema de búsqueda y filtros
- [ ] Dashboard con gráficos (Chart.js)
- [ ] Gestión de pagos
- [ ] Reportes y estadísticas
- [ ] Notificaciones
- [ ] Gestión de roles y permisos

## 📝 Notas Importantes

1. **Variables de entorno**: Asegúrate de crear `.env.local` con tus credenciales de Supabase
2. **Base de datos**: Ejecuta el SQL en Supabase antes de usar la aplicación
3. **Seguridad**: Las políticas RLS están configuradas básicamente, ajusta según necesidades
4. **Roles**: Los usuarios nuevos se crean con rol 'huesped' por defecto

## 🆘 Solución de Problemas

### Error: "Missing Supabase URL"
- Verifica que `.env.local` existe y tiene las variables correctas
- Reinicia el servidor de desarrollo

### Error: "Table does not exist"
- Ejecuta el SQL en Supabase SQL Editor
- Verifica que las tablas se crearon correctamente

### Error de autenticación
- Verifica las credenciales en `.env.local`
- Asegúrate de que el proyecto de Supabase esté activo

---

**¡Todo listo para empezar a desarrollar!** 🚀

