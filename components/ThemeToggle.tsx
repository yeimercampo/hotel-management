'use client'

import { useEffect, useState } from 'react'

export default function ThemeToggle() {
  const [darkMode, setDarkMode] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Leer el estado actual del DOM (el script del head ya lo configuró)
    const htmlElement = document.documentElement
    const isCurrentlyDark = htmlElement.classList.contains('dark')
    
    // Sincronizar el estado con el DOM
    setDarkMode(isCurrentlyDark)
    setMounted(true)
  }, [])

  const toggleTheme = () => {
    const htmlElement = document.documentElement
    const isCurrentlyDark = htmlElement.classList.contains('dark')
    const newDarkMode = !isCurrentlyDark
    
    // Actualizar el DOM primero
    if (newDarkMode) {
      htmlElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      htmlElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
    
    // Luego actualizar el estado de React
    setDarkMode(newDarkMode)
    
    console.log('Tema cambiado a:', newDarkMode ? 'oscuro' : 'claro')
  }

  // Evitar flash de contenido incorrecto durante la hidratación
  if (!mounted) {
    return null
  }

  return (
    <button
      onClick={toggleTheme}
      className="fixed bottom-6 right-6 z-50 flex items-center justify-center rounded-full bg-indigo-600 p-3 text-white shadow-lg transition-all duration-300 hover:bg-indigo-700 hover:scale-110 active:scale-95 dark:bg-indigo-500 dark:hover:bg-indigo-600"
      aria-label={darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      title={darkMode ? 'Modo oscuro activo - Click para modo claro' : 'Modo claro activo - Click para modo oscuro'}
    >
      {darkMode ? (
        <svg
          className="h-6 w-6 transition-transform duration-300"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
          />
        </svg>
      ) : (
        <svg
          className="h-6 w-6 transition-transform duration-300"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
          />
        </svg>
      )}
    </button>
  )
}

