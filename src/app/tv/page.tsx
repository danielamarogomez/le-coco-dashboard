'use client'

import { useEffect, useState } from 'react'
import { getRankingHoy, getObjetivosProducto, AVATAR_COLORS, getInitials } from '@/lib/mock-data'
import { RankingEntry, ObjetivoProducto } from '@/lib/types'
import { Check } from 'lucide-react'
import Logo from '@/components/Logo'

// Ranking basado en platos vendidos (derivado de ventas_hoy relativo al grupo)
function getRankingProductos(ranking: RankingEntry[]): (RankingEntry & { platosVendidos: number; pctObjetivo: number })[] {
  const total = ranking.reduce((a, r) => a + r.ventas_hoy, 0)
  return ranking
    .map(r => {
      // Simulamos platos vendidos proporcional a sus ventas (ticket medio ~22.5€)
      const platosVendidos = Math.round(r.ventas_hoy / 22.5)
      // Objetivo individual: total comensales del día / num empleados objetivo teórico
      const objetivoPersonal = Math.max(Math.round((total / 22.5) / ranking.length), 1)
      const pctObjetivo = Math.min(Math.round((platosVendidos / objetivoPersonal) * 100), 999)
      return { ...r, platosVendidos, pctObjetivo }
    })
    .sort((a, b) => b.platosVendidos - a.platosVendidos)
    .map((r, i) => ({ ...r, posicion: i + 1 }))
}

export default function TvPage() {
  const [ranking, setRanking]     = useState<RankingEntry[]>([])
  const [productos, setProductos] = useState<ObjetivoProducto[]>([])
  const [clock, setClock]         = useState('')

  useEffect(() => {
    function refresh() {
      setRanking(getRankingHoy())
      setProductos(getObjetivosProducto())
    }
    refresh()
    const id = setInterval(refresh, 30000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    function tick() { setClock(new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' })) }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  const rankingProductos = getRankingProductos(ranking)
  const alcanzados = productos.filter(p => p.actual >= p.objetivo).length

  return (
    <div className="h-screen flex flex-col overflow-hidden select-none"
      style={{ background: '#0A0A0F', fontFamily: 'Inter, system-ui, sans-serif' }}>

      {/* ── Header ─────────────────────────────────────────────── */}
      <header className="flex items-center justify-between px-10 py-4 flex-shrink-0"
        style={{ borderBottom: '1px solid rgba(201,168,76,0.15)' }}>
        <div className="flex items-center gap-6">
          <Logo style={{ color: '#C9A84C', width: 130 }} />
          <div className="w-px h-5" style={{ background: 'rgba(201,168,76,0.3)' }} />
          <div className="text-sm text-white/40 tracking-widest uppercase">Salamanca</div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-mono font-light tracking-wider">{clock}</div>
          <div className="text-xs text-white/30 mt-0.5 capitalize">
            {new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
          </div>
        </div>
      </header>

      {/* ── Body ────────────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">

        {/* ── COLUMNA PRINCIPAL (izquierda): Objetivos de platos ── */}
        <div className="flex flex-col flex-1 px-8 py-5 overflow-hidden">
          {/* Título */}
          <div className="flex items-center justify-between mb-4 flex-shrink-0">
            <div>
              <div className="text-xs text-white/30 uppercase tracking-[0.2em] mb-0.5">Objetivos del día</div>
              <div className="text-2xl font-semibold">Platos del día</div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm px-4 py-1.5 rounded-full font-medium"
                style={{ background: alcanzados === productos.length ? 'rgba(86,201,160,0.15)' : 'rgba(255,255,255,0.07)', color: alcanzados === productos.length ? '#56C9A0' : 'rgba(255,255,255,0.5)' }}>
                {alcanzados} / {productos.length} alcanzados
              </span>
            </div>
          </div>

          {/* Grid de productos */}
          <div className="grid grid-cols-2 gap-3 flex-1 overflow-hidden content-start">
            {productos.map(p => {
              const pct       = Math.min((p.actual / p.objetivo) * 100, 100)
              const alcanzado = p.actual >= p.objetivo
              const restante  = Math.max(p.objetivo - p.actual, 0)

              return (
                <div key={p.id}
                  className="flex flex-col gap-2 px-5 py-4 rounded-2xl"
                  style={{
                    background: alcanzado ? 'rgba(86,201,160,0.06)' : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${alcanzado ? 'rgba(86,201,160,0.3)' : 'rgba(255,255,255,0.07)'}`,
                  }}>
                  {/* Nombre + estado */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-base leading-tight truncate">{p.producto}</div>
                      <div className="text-xs text-white/30 mt-0.5">{p.categoria}</div>
                    </div>
                    {alcanzado
                      ? <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(86,201,160,0.2)' }}>
                          <Check size={13} className="text-emerald-400" />
                        </div>
                      : <div className="text-xs text-white/30 flex-shrink-0 mt-0.5">{restante} restantes</div>
                    }
                  </div>

                  {/* Número grande */}
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-bold" style={{ color: alcanzado ? '#56C9A0' : p.color }}>
                      {p.actual}
                    </span>
                    <span className="text-white/30 text-base">/ {p.objetivo}</span>
                    <span className="text-xs text-white/25 ml-1">{p.unidad}</span>
                  </div>

                  {/* Barra */}
                  <div className="h-2.5 rounded-full bg-white/5 overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, background: alcanzado ? '#56C9A0' : p.color }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* ── COLUMNA DERECHA: Ranking por platos ─────────────── */}
        <div className="flex flex-col w-[320px] flex-shrink-0 px-6 py-5 overflow-hidden"
          style={{ borderLeft: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="mb-4 flex-shrink-0">
            <div className="text-xs text-white/30 uppercase tracking-[0.2em] mb-0.5">Clasificación</div>
            <div className="text-lg font-semibold">Ranking del equipo</div>
          </div>

          <div className="flex flex-col gap-2 flex-1 overflow-hidden">
            {rankingProductos.map((r, i) => {
              const color  = AVATAR_COLORS[r.id] || '#888'
              const podium = i < 3
              const medalBg = [
                'linear-gradient(135deg,#FFD700,#FFA500)',
                'linear-gradient(135deg,#C0C0C0,#909090)',
                'linear-gradient(135deg,#CD7F32,#9A5A20)',
              ]

              return (
                <div key={r.id} className="flex items-center gap-3 px-3 py-2.5 rounded-xl flex-shrink-0"
                  style={{
                    background: podium ? `linear-gradient(90deg,${color}12,transparent)` : 'rgba(255,255,255,0.02)',
                    border: `1px solid ${podium ? color + '20' : 'rgba(255,255,255,0.05)'}`,
                  }}>
                  {/* Posición */}
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                    style={podium
                      ? { background: medalBg[i], color: '#fff' }
                      : { background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.3)' }}>
                    {i + 1}
                  </div>

                  {/* Avatar */}
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                    style={{ background: color }}>
                    {getInitials(r.nombre, r.apellido)}
                  </div>

                  {/* Nombre */}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold truncate">{r.nombre}</div>
                    <div className="text-xs text-white/30">{r.platosVendidos} platos vendidos</div>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="flex items-center gap-2 mt-3 flex-shrink-0">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-white/20">En directo</span>
          </div>
        </div>
      </div>
    </div>
  )
}
