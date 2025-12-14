'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nombre, setNombre] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      // Validar que las variables de entorno estén configuradas
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        throw new Error('Configuración de Supabase no encontrada. Verifica las variables de entorno.')
      }

      console.log('Iniciando registro...', { email, nombre })

      // Paso 1: Crear usuario en Supabase Auth
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            nombre,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (signUpError) {
        console.error('Error en signUp:', signUpError)
        throw signUpError
      }

      if (!data.user) {
        throw new Error('No se pudo crear el usuario. Intenta nuevamente.')
      }

      console.log('Usuario creado en auth:', data.user.id)

      // Paso 2: Verificar si el registro en usuarios ya existe (por el trigger)
      const { data: existingUser } = await supabase
        .from('usuarios')
        .select('id')
        .eq('id', data.user.id)
        .single()

      if (existingUser) {
        console.log('Usuario ya existe en tabla usuarios (creado por trigger)')
        setSuccess(true)
        setTimeout(() => {
          router.push('/login')
        }, 2000)
        return
      }

      // Paso 3: Esperar un momento para que el trigger se ejecute (si está configurado)
      await new Promise(resolve => setTimeout(resolve, 500))

      // Paso 4: Verificar nuevamente si el usuario existe (el trigger puede haberlo creado)
      const { data: checkUserAgain } = await supabase
        .from('usuarios')
        .select('id, email, nombre')
        .eq('id', data.user.id)
        .single()

      if (checkUserAgain) {
        console.log('Usuario existe en tabla usuarios (creado por trigger)')
        setSuccess(true)
        setTimeout(() => {
          router.push('/login')
        }, 2000)
        return
      }

      // Paso 5: Intentar crear el registro manualmente si el trigger no funcionó
      console.log('Trigger no creó el usuario, intentando crear manualmente...')
      const { error: dbError, data: insertedData } = await supabase
        .from('usuarios')
        .insert({
          id: data.user.id,
          email: data.user.email!,
          nombre,
          rol: 'huesped',
        })
        .select()

      // Si hay error, verificar PRIMERO si el usuario existe antes de procesar el error
      if (dbError) {
        console.error('Error al insertar en usuarios:', dbError)
        console.error('Error completo:', JSON.stringify(dbError, null, 2))
        
        // PRIMERO: Verificar si el usuario existe (el trigger puede haberlo creado)
        console.log('Verificando si el usuario existe a pesar del error...')
        const { data: errorCheckUser, error: checkError } = await supabase
          .from('usuarios')
          .select('id, email, nombre')
          .eq('id', data.user.id)
          .single()

        if (errorCheckUser && !checkError) {
          console.log('✅ Usuario existe en la tabla (el trigger funcionó correctamente)')
          setSuccess(true)
          setTimeout(() => {
            router.push('/login')
          }, 2000)
          return
        }

        // Si el usuario NO existe, procesar el error
        const errorString = JSON.stringify(dbError).toLowerCase()
        const errorMessage = dbError.message || (typeof dbError === 'string' ? dbError : errorString)
        const errorCode = dbError.code || dbError.hint || ''
        const isEmptyError = !errorMessage || errorMessage === '{}' || Object.keys(dbError).length === 0

        // Si es error de duplicado
        if (
          errorCode === '23505' || 
          errorMessage.includes('duplicate') ||
          errorMessage.includes('unique constraint') ||
          errorString.includes('duplicate') ||
          errorString.includes('23505')
        ) {
          console.log('Usuario ya existe (duplicado), continuando...')
          setSuccess(true)
          setTimeout(() => {
            router.push('/login')
          }, 2000)
          return
        }

        // Si es error de RLS
        if (
          errorCode === '42501' || 
          errorMessage.includes('row-level security') ||
          errorMessage.includes('permission denied') ||
          errorMessage.includes('policy') ||
          errorString.includes('rls') ||
          errorString.includes('42501')
        ) {
          throw new Error(
            'Error de permisos (RLS). Verifica que las políticas RLS estén configuradas correctamente. ' +
            'Ejecuta el script fix-registro.sql en Supabase SQL Editor.'
          )
        }

        // Si el error está vacío y el usuario no existe, es un problema real
        if (isEmptyError) {
          throw new Error(
            'Error al crear registro: El usuario no se pudo crear en la base de datos. ' +
            'Verifica que las políticas RLS estén configuradas. Ejecuta fix-registro.sql en Supabase.'
          )
        }

        // Otro tipo de error
        throw new Error(
          `Error al crear registro: ${errorMessage || JSON.stringify(dbError)}. ` +
          `Revisa la consola para más detalles.`
        )
      }

      console.log('Registro creado exitosamente:', insertedData)
      setSuccess(true)
      setTimeout(() => {
        router.push('/login')
      }, 2000)
    } catch (error: any) {
      console.error('Error completo:', error)
      setError(error.message || 'Error al registrarse. Revisa la consola para más detalles.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 px-4">
        <div className="w-full max-w-md space-y-8 rounded-2xl bg-white dark:bg-gray-800 p-8 shadow-xl text-center">
          <div className="text-green-600 dark:text-green-400 text-5xl mb-4">✓</div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">¡Registro exitoso!</h2>
          <p className="text-gray-600 dark:text-gray-300">Redirigiendo al login...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 px-4">
      <div className="w-full max-w-md space-y-8 rounded-2xl bg-white dark:bg-gray-800 p-8 shadow-xl">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">🏨 Hotel Management</h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">Crea tu cuenta</p>
        </div>

        <form onSubmit={handleRegister} className="mt-8 space-y-6">
          {error && (
            <div className="rounded-md bg-red-50 dark:bg-red-900/20 p-4">
              <p className="text-sm text-red-800 dark:text-red-300">{error}</p>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="nombre" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Nombre completo
              </label>
              <input
                id="nombre"
                name="nombre"
                type="text"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 placeholder:text-gray-400 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
                placeholder="Juan Pérez"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 placeholder:text-gray-400 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
                placeholder="tu@email.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Contraseña
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 placeholder:text-gray-400 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
                placeholder="••••••••"
                minLength={6}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-indigo-600 px-4 py-2 text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
            >
              {loading ? 'Registrando...' : 'Registrarse'}
            </button>
          </div>
        </form>

        <div className="text-center text-sm">
          <p className="text-gray-600 dark:text-gray-300">
            ¿Ya tienes cuenta?{' '}
            <Link href="/login" className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

