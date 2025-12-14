# 🌙 Guía: Modo Oscuro en Tailwind CSS

## ✅ Configuración Completada

He configurado el modo oscuro para tu proyecto usando Tailwind CSS v4.

## 📁 Archivos Modificados/Creados

### 1. `tailwind.config.ts` ✅
- Configurado `darkMode: 'class'` para alternar con clases CSS
- Configuración de contenido para escanear archivos

### 2. `app/globals.css` ✅
- Agregada clase `.dark` para modo oscuro
- Variables CSS para colores en modo claro y oscuro
- Transiciones suaves entre modos

### 3. `app/layout.tsx` ✅
- Agregado `suppressHydrationWarning` para evitar warnings con el modo oscuro
- Cambiado idioma a español

### 4. `components/ThemeToggle.tsx` ✅ (Opcional)
- Componente para alternar entre modo claro y oscuro
- Guarda la preferencia en localStorage
- Botón flotante en la esquina inferior derecha

## 🎨 Cómo Usar el Modo Oscuro

### Opción 1: Usar el Toggle (Recomendado)

1. **Agregar el componente al layout:**
   ```tsx
   import ThemeToggle from '@/components/ThemeToggle'
   
   export default function RootLayout({ children }) {
     return (
       <html lang="es" suppressHydrationWarning>
         <body>
           {children}
           <ThemeToggle />
         </body>
       </html>
     )
   }
   ```

2. **El botón aparecerá en la esquina inferior derecha**
3. **Los usuarios pueden hacer clic para alternar el tema**

### Opción 2: Usar Clases Manualmente

Puedes agregar la clase `dark` al elemento `<html>`:

```tsx
<html lang="es" className="dark">
```

### Opción 3: Detectar Preferencia del Sistema

El CSS ya está configurado para detectar la preferencia del sistema automáticamente usando `@media (prefers-color-scheme: dark)`.

## 🎨 Usar Clases de Modo Oscuro en Componentes

Ahora puedes usar las clases de Tailwind con el prefijo `dark:`:

```tsx
<div className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
  Contenido que cambia de color en modo oscuro
</div>
```

### Ejemplos:

```tsx
// Fondo
<div className="bg-white dark:bg-gray-800">

// Texto
<p className="text-gray-900 dark:text-gray-100">

// Bordes
<div className="border-gray-300 dark:border-gray-700">

// Botones
<button className="bg-indigo-600 dark:bg-indigo-500">
```

## 🔧 Configuración Actual

### Variables CSS

**Modo Claro:**
- `--background: #ffffff`
- `--foreground: #171717`

**Modo Oscuro:**
- `--background: #0a0a0a`
- `--foreground: #ededed`

### Clase `.dark`

Cuando el elemento `<html>` tiene la clase `dark`, se aplican los colores oscuros.

## 📝 Actualizar Componentes Existentes

Para que los componentes existentes soporten modo oscuro, agrega las clases `dark:`:

### Login y Registro

Los componentes ya tienen algunos estilos, pero puedes mejorarlos:

```tsx
// Ejemplo: Input con modo oscuro
<input className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600" />
```

## 🚀 Próximos Pasos

1. **Agregar ThemeToggle al layout** (opcional pero recomendado)
2. **Actualizar componentes existentes** con clases `dark:`
3. **Probar el modo oscuro** en todas las páginas

## 🎯 Ejemplo Completo

```tsx
'use client'

export default function MyComponent() {
  return (
    <div className="
      bg-white dark:bg-gray-900
      text-gray-900 dark:text-white
      border border-gray-200 dark:border-gray-700
      rounded-lg p-4
      transition-colors duration-300
    ">
      <h2 className="text-2xl font-bold mb-4">
        Título
      </h2>
      <p className="text-gray-600 dark:text-gray-400">
        Este texto se adapta al modo oscuro
      </p>
    </div>
  )
}
```

## ✅ Verificación

Para verificar que funciona:

1. Abre la aplicación en el navegador
2. Abre la consola (F12)
3. Ejecuta: `document.documentElement.classList.add('dark')`
4. La página debería cambiar a modo oscuro

O usa el componente `ThemeToggle` si lo agregaste al layout.

---

**¡El modo oscuro está configurado y listo para usar!** 🌙

