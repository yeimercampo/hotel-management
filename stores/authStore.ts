import { create } from 'zustand'
import { User } from '@supabase/supabase-js'
import { Usuario } from '@/types'

interface AuthState {
  user: User | null
  usuario: Usuario | null
  loading: boolean
  setUser: (user: User | null) => void
  setUsuario: (usuario: Usuario | null) => void
  setLoading: (loading: boolean) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  usuario: null,
  loading: true,
  setUser: (user) => set({ user }),
  setUsuario: (usuario) => set({ usuario }),
  setLoading: (loading) => set({ loading }),
  logout: () => set({ user: null, usuario: null }),
}))

