import { Database } from './database.types'

export type Usuario = Database['public']['Tables']['usuarios']['Row']
export type Habitacion = Database['public']['Tables']['habitaciones']['Row']
export type Reserva = Database['public']['Tables']['reservas']['Row']
export type Pago = Database['public']['Tables']['pagos']['Row']

export type UsuarioInsert = Database['public']['Tables']['usuarios']['Insert']
export type HabitacionInsert = Database['public']['Tables']['habitaciones']['Insert']
export type ReservaInsert = Database['public']['Tables']['reservas']['Insert']
export type PagoInsert = Database['public']['Tables']['pagos']['Insert']

export type UsuarioUpdate = Database['public']['Tables']['usuarios']['Update']
export type HabitacionUpdate = Database['public']['Tables']['habitaciones']['Update']
export type ReservaUpdate = Database['public']['Tables']['reservas']['Update']
export type PagoUpdate = Database['public']['Tables']['pagos']['Update']

export type RolUsuario = 'admin' | 'recepcionista' | 'huesped'
export type TipoHabitacion = 'individual' | 'doble' | 'suite' | 'familiar'
export type EstadoHabitacion = 'disponible' | 'ocupada' | 'mantenimiento' | 'reservada'
export type EstadoReserva = 'pendiente' | 'confirmada' | 'cancelada' | 'completada'
export type MetodoPago = 'efectivo' | 'tarjeta' | 'transferencia'
export type EstadoPago = 'pendiente' | 'completado' | 'cancelado'

