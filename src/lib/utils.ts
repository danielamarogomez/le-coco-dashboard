import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatEur(amount: number): string {
  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(amount)
}

export function formatPct(value: number, total: number): string {
  if (total === 0) return '0%'
  return `${Math.round((value / total) * 100)}%`
}

export function getEstadoObjetivo(actual: number, objetivo: number): 'adelante' | 'camino' | 'detras' {
  const pct = actual / objetivo
  if (pct >= 1.05) return 'adelante'
  if (pct >= 0.85) return 'camino'
  return 'detras'
}

export function getEstadoColor(estado: 'adelante' | 'camino' | 'detras'): string {
  return {
    adelante: 'text-emerald-400',
    camino: 'text-amber-400',
    detras: 'text-rose-400',
  }[estado]
}

export function getEstadoLabel(estado: 'adelante' | 'camino' | 'detras'): string {
  return {
    adelante: '🚀 Por delante',
    camino: '📍 En camino',
    detras: '⚠️ Por detrás',
  }[estado]
}
