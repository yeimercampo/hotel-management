# 🏨 Hotel Management System

Sistema de gestión hotelera desarrollado con Next.js, TypeScript, Tailwind CSS y Supabase.

## 🚀 Características

- ✅ Autenticación completa (Login/Registro)
- ✅ Gestión de usuarios con roles (Admin, Recepcionista, Huésped)
- ✅ Base de datos PostgreSQL con Supabase
- ✅ TypeScript para type safety
- ✅ Tailwind CSS para estilos
- ✅ Zustand para gestión de estado
- ✅ Chart.js para gráficos y reportes

## 📋 Prerequisitos

- Node.js 18+ instalado
- Cuenta de Supabase (gratis en [supabase.com](https://supabase.com))

## 🛠️ Instalación

1. **Clonar o navegar al proyecto**
   ```bash
   cd hotel-management
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno**
   
   Crea un archivo `.env.local` basado en `.env.local.example`:
   ```bash
   cp .env.local.example .env.local
   ```
   
   Luego edita `.env.local` y agrega tus credenciales de Supabase:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=tu_url_de_supabase
   NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_clave_anonima
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

4. **Configurar Supabase**
   
   - Crea un proyecto en [supabase.com](https://supabase.com)
   - Ve a Settings > API
   - Copia la URL y la anon key
   - Pégalas en `.env.local`

5. **Crear tablas en Supabase**
   
   Ejecuta este SQL en el SQL Editor de Supabase:
   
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

   -- Políticas básicas (ajustar según necesidades)
   CREATE POLICY "Users can view own data" ON usuarios
     FOR SELECT USING (auth.uid() = id);

   CREATE POLICY "Public can view habitaciones" ON habitaciones
     FOR SELECT USING (true);

   CREATE POLICY "Users can view own reservas" ON reservas
     FOR SELECT USING (auth.uid() = huesped_id);
   ```

## 🏃 Ejecutar el proyecto

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## 📁 Estructura del Proyecto

```
hotel-management/
├── app/                    # Next.js App Router
│   ├── auth/              # Rutas de autenticación
│   ├── dashboard/         # Dashboard principal
│   ├── login/             # Página de login
│   ├── register/          # Página de registro
│   └── layout.tsx         # Layout principal
├── lib/                    # Utilidades y helpers
│   ├── supabase/          # Clientes de Supabase
│   └── utils.ts           # Funciones utilitarias
├── stores/                 # Stores de Zustand
│   └── authStore.ts       # Store de autenticación
├── types/                  # Tipos TypeScript
│   ├── database.types.ts   # Tipos de base de datos
│   └── index.ts           # Tipos exportados
└── middleware.ts           # Middleware de Next.js
```

## 🔐 Autenticación

El sistema incluye:
- Login con email y contraseña
- Registro de nuevos usuarios
- Sesiones persistentes
- Protección de rutas con middleware

## 📊 Próximos Pasos

- [ ] Implementar CRUD de habitaciones
- [ ] Implementar CRUD de reservas
- [ ] Dashboard con gráficos (Chart.js)
- [ ] Gestión de pagos
- [ ] Reportes y estadísticas
- [ ] Sistema de notificaciones

## 🛡️ Seguridad

- Row Level Security (RLS) en Supabase
- Validación de tipos con TypeScript
- Protección de rutas con middleware
- Variables de entorno para credenciales

## 📝 Licencia

Este proyecto es parte de un proyecto académico.
