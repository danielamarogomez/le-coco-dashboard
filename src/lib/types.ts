export type Rol = 'admin' | 'empleado'
export type Turno = 'comida' | 'cena'
export type ResultadoPuja = 'pendiente' | 'ganado' | 'perdido'

export interface Restaurante {
  id: string
  nombre: string
  direccion: string
  ciudad: string
}

export interface Empleado {
  id: string
  restaurante_id: string
  nombre: string
  apellido: string
  email: string
  avatar_url?: string
  rol: Rol
  activo: boolean
  puntos_totales: number
}

export interface Producto {
  id: string
  nombre: string
  categoria: string
  precio: number
  puntos_base: number
  es_premium: boolean
}

export interface Venta {
  id: string
  restaurante_id: string
  empleado_id: string
  importe: number
  comensales: number
  puntos_generados: number
  fecha_hora: string
  turno: Turno
}

export interface Incentivo {
  id: string
  titulo: string
  descripcion: string
  tipo: 'individual' | 'equipo'
  objetivo_puntos: number
  recompensa: string
  recompensa_puntos: number
  fecha_inicio: string
  fecha_fin: string
  activo: boolean
}

export interface IncentivoProceso {
  incentivo_id: string
  empleado_id: string
  puntos_acumulados: number
  completado: boolean
}

export interface Puja {
  id: string
  apostador_id: string
  favorito_id: string
  puntos_apostados: number
  fecha: string
  resultado: ResultadoPuja
  puntos_ganados: number
  multiplicador: number
}

export interface Objetivo {
  id: string
  tipo: 'diario' | 'mensual'
  importe_objetivo: number
  fecha: string
}

export interface RankingEntry {
  id: string
  nombre: string
  apellido: string
  avatar_url?: string
  puntos_hoy: number
  ventas_hoy: number
  num_ventas: number
  posicion: number
}

export interface ObjetivoProducto {
  id: string
  producto: string
  categoria: string
  objetivo: number
  actual: number
  unidad: string
  color: string
}

export interface RankingEmpleadoReto {
  empleado_id: string
  nombre: string
  apellido: string
  progreso: number
  objetivo: number
}

export interface RetoEmpleado {
  id: string
  titulo: string
  descripcion: string
  objetivo_valor: number
  unidad: string
  recompensa: string
  destinatarios: string[]
  activo: boolean
  fecha_fin: string
  progreso: RankingEmpleadoReto[]
}

export interface KPIsHoy {
  ventas_totales: number
  comensales_totales: number
  ticket_medio: number
  num_ventas: number
}
