export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      usuarios: {
        Row: {
          id: string
          email: string
          nombre: string
          rol: 'admin' | 'recepcionista' | 'huesped'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          nombre: string
          rol?: 'admin' | 'recepcionista' | 'huesped'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          nombre?: string
          rol?: 'admin' | 'recepcionista' | 'huesped'
          created_at?: string
          updated_at?: string
        }
      }
      habitaciones: {
        Row: {
          id: string
          numero: string
          tipo: 'individual' | 'doble' | 'suite' | 'familiar'
          capacidad: number
          precio_noche: number
          estado: 'disponible' | 'ocupada' | 'mantenimiento' | 'reservada'
          descripcion: string | null
          servicios: string[] | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          numero: string
          tipo: 'individual' | 'doble' | 'suite' | 'familiar'
          capacidad: number
          precio_noche: number
          estado?: 'disponible' | 'ocupada' | 'mantenimiento' | 'reservada'
          descripcion?: string | null
          servicios?: string[] | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          numero?: string
          tipo?: 'individual' | 'doble' | 'suite' | 'familiar'
          capacidad?: number
          precio_noche?: number
          estado?: 'disponible' | 'ocupada' | 'mantenimiento' | 'reservada'
          descripcion?: string | null
          servicios?: string[] | null
          created_at?: string
          updated_at?: string
        }
      }
      reservas: {
        Row: {
          id: string
          huesped_id: string
          habitacion_id: string
          fecha_entrada: string
          fecha_salida: string
          numero_huespedes: number
          estado: 'pendiente' | 'confirmada' | 'cancelada' | 'completada'
          precio_total: number
          usuario_creacion_id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          huesped_id: string
          habitacion_id: string
          fecha_entrada: string
          fecha_salida: string
          numero_huespedes: number
          estado?: 'pendiente' | 'confirmada' | 'cancelada' | 'completada'
          precio_total: number
          usuario_creacion_id: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          huesped_id?: string
          habitacion_id?: string
          fecha_entrada?: string
          fecha_salida?: string
          numero_huespedes?: number
          estado?: 'pendiente' | 'confirmada' | 'cancelada' | 'completada'
          precio_total?: number
          usuario_creacion_id?: string
          created_at?: string
          updated_at?: string
        }
      }
      pagos: {
        Row: {
          id: string
          reserva_id: string
          monto: number
          metodo_pago: 'efectivo' | 'tarjeta' | 'transferencia'
          fecha_pago: string
          estado: 'pendiente' | 'completado' | 'cancelado'
          created_at: string
        }
        Insert: {
          id?: string
          reserva_id: string
          monto: number
          metodo_pago: 'efectivo' | 'tarjeta' | 'transferencia'
          fecha_pago?: string
          estado?: 'pendiente' | 'completado' | 'cancelado'
          created_at?: string
        }
        Update: {
          id?: string
          reserva_id?: string
          monto?: number
          metodo_pago?: 'efectivo' | 'tarjeta' | 'transferencia'
          fecha_pago?: string
          estado?: 'pendiente' | 'completado' | 'cancelado'
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      rol_usuario: 'admin' | 'recepcionista' | 'huesped'
      tipo_habitacion: 'individual' | 'doble' | 'suite' | 'familiar'
      estado_habitacion: 'disponible' | 'ocupada' | 'mantenimiento' | 'reservada'
      estado_reserva: 'pendiente' | 'confirmada' | 'cancelada' | 'completada'
      metodo_pago: 'efectivo' | 'tarjeta' | 'transferencia'
      estado_pago: 'pendiente' | 'completado' | 'cancelado'
    }
  }
}

