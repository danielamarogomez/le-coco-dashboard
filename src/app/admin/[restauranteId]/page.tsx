'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import {
  RESTAURANTES_GRUPO, EMPLEADOS_POR_RESTAURANTE, ADMINS_POR_RESTAURANTE,
  AVATAR_COLORS, getInitials, getRankingPorRestaurante, getObjetivosProducto,
} from '@/lib/mock-data'
import { formatEur } from '@/lib/utils'
import { RankingEntry, ObjetivoProducto } from '@/lib/types'
import {
  LogOut, TrendingUp, TrendingDown, Users, Target,
  Trophy, Check, Building2, ChevronLeft,
} from 'lucide-react'
import ChatAgent from '@/components/ChatAgent'

export default function AdminRestaurantePage() {
  const router = useRouter()
  const params = useParams()
  const rid    = params.restauranteId as string

  const restaurante = RESTAURANTES_GRUPO.find(r => r.id === rid)
  const admin       = ADMINS_POR_RESTAURANTE[rid]

  const [ranking, setRanking]     = useState<RankingEntry[]>([])
  const [productos, setProductos] = useState<ObjetivoProducto[]>([])
  const [tab, setTab]             = useState<'resumen' | 'equipo' | 'objetivos'>('resumen')

  useEffect(() => {
    if (!restaurante) { router.push('/grupo'); return }
    function refresh() {
      setRanking(getRankingPorRestaurante(rid))
      setProductos(getObjetivosProducto())
    }
    refresh()
    const id = setInterval(refresh, 30000)
    return () => clearInterval(id)
  }, [rid, restaurante, router])

  if (!restaurante || !admin) return null

  const pctMes = Math.round((restaurante.ventasMes / restaurante.objetivoMensual) * 100)
  const pctHoy = Math.round((restaurante.ventasHoy / restaurante.objetivoHoy) * 100)
  const alcanzados = productos.filter(p => p.actual >= p.objetivo).length

  const TABS = [
    { key: 'resumen'  as const, label: 'Resumen' },
    { key: 'equipo'   as const, label: 'Equipo' },
    { key: 'objetivos'as const, label: 'Objetivos' },
  ]

  return (
    <div className="min-h-screen" style={{ background: 'var(--dark-bg)' }}>
      {/* Header */}
      <header className="border-b px-6 py-3 flex items-center gap-4 sticky top-0 z-10"
        style={{ background: 'rgba(10,10,15,0.96)', borderColor: 'var(--dark-border)', backdropFilter: 'blur(12px)' }}>
        <button onClick={() => router.push('/grupo')}
          className="flex items-center gap-1.5 text-sm text-white/40 hover:text-white/70 transition-colors">
          <ChevronLeft size={16} /> Grupo
        </button>
        <div className="w-px h-5" style={{ background: 'rgba(255,255,255,0.1)' }} />
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold"
            style={{ background: `${restaurante.color}25`, color: restaurante.color }}>
            {restaurante.nombre.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="font-semibold text-sm">{restaurante.nombre}</div>
            <div className="text-xs text-white/30">{restaurante.zona} · {restaurante.direccion}</div>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <span className="text-xs text-white/30">Admin: {admin.nombre} {admin.apellido}</span>
          <button onClick={() => router.push('/')}
            className="flex items-center gap-1.5 text-sm text-white/40 hover:text-white/70 transition-colors">
            <LogOut size={15} /> Salir
          </button>
        </div>
      </header>

      {/* KPI strip */}
      <div className="border-b px-6 py-4 grid grid-cols-2 lg:grid-cols-4 gap-4"
        style={{ borderColor: 'var(--dark-border)', background: 'rgba(255,255,255,0.01)' }}>
        <KpiStrip label="Facturado mes" value={formatEur(restaurante.ventasMes)}
          sub={`${pctMes}% del objetivo`} color={pctMes >= 80 ? '#56C9A0' : '#C9A84C'} />
        <KpiStrip label="Objetivo mensual" value={formatEur(restaurante.objetivoMensual)} sub="meta del mes" />
        <KpiStrip label="Ventas hoy" value={formatEur(restaurante.ventasHoy)}
          sub={`${pctHoy}% del objetivo diario`} color={pctHoy >= 100 ? '#56C9A0' : undefined} />
        <KpiStrip label="Tendencia" value={`${restaurante.tendencia >= 0 ? '+' : ''}${restaurante.tendencia}%`}
          sub="vs semana pasada" color={restaurante.tendencia >= 0 ? '#56C9A0' : '#E86B6B'}
          icon={restaurante.tendencia >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />} />
      </div>

      {/* Tabs */}
      <div className="border-b px-6 flex gap-1" style={{ borderColor: 'var(--dark-border)' }}>
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-all ${tab === t.key ? 'border-amber-400 text-white' : 'border-transparent text-white/40 hover:text-white/70'}`}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="px-6 py-6">
        {tab === 'resumen'   && <TabResumen restaurante={restaurante} ranking={ranking} pctMes={pctMes} />}
        {tab === 'equipo'    && <TabEquipo ranking={ranking} restauranteId={rid} router={router} />}
        {tab === 'objetivos' && <TabObjetivos productos={productos} alcanzados={alcanzados} />}
      </div>

      <ChatAgent />
    </div>
  )
}

// ─── KPI strip ────────────────────────────────────────────────────────────────
function KpiStrip({ label, value, sub, color, icon }: { label: string; value: string; sub: string; color?: string; icon?: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs text-white/30 mb-1">{label}</div>
      <div className="flex items-center gap-1.5">
        {icon && <span style={{ color }}>{icon}</span>}
        <div className="text-xl font-bold" style={{ color: color ?? 'white' }}>{value}</div>
      </div>
      <div className="text-xs text-white/30 mt-0.5">{sub}</div>
    </div>
  )
}

// ─── Tab Resumen ───────────────────────────────────────────────────────────────
function TabResumen({ restaurante, ranking, pctMes }: {
  restaurante: typeof RESTAURANTES_GRUPO[0]
  ranking: RankingEntry[]
  pctMes: number
}) {
  return (
    <div className="space-y-6">
      {/* Progreso mensual */}
      <div className="card">
        <div className="flex items-center justify-between mb-3">
          <div className="text-sm font-medium">Progreso del mes</div>
          <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${pctMes >= 80 ? 'text-emerald-400 bg-emerald-500/10' : 'text-amber-400 bg-amber-500/10'}`}>
            {pctMes}% completado
          </span>
        </div>
        <div className="h-3 rounded-full bg-white/5 overflow-hidden mb-2">
          <div className="h-full rounded-full transition-all"
            style={{ width: `${Math.min(pctMes, 100)}%`, background: pctMes >= 80 ? '#56C9A0' : restaurante.color }} />
        </div>
        <div className="flex justify-between text-xs text-white/30">
          <span>{formatEur(restaurante.ventasMes)} facturados</span>
          <span>Objetivo: {formatEur(restaurante.objetivoMensual)}</span>
        </div>
      </div>

      {/* Top 3 */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Trophy size={15} className="text-amber-400" />
          <span className="text-sm font-medium">Top del equipo hoy</span>
        </div>
        <div className="space-y-2">
          {ranking.slice(0, 3).map((r, i) => {
            const c = AVATAR_COLORS[r.id] || '#888'
            const medals = [
              'linear-gradient(135deg,#FFD700,#FFA500)',
              'linear-gradient(135deg,#C0C0C0,#909090)',
              'linear-gradient(135deg,#CD7F32,#9A5A20)',
            ]
            return (
              <div key={r.id} className="flex items-center gap-3 p-3 rounded-xl"
                style={{ background: `${c}10`, border: `1px solid ${c}20` }}>
                <div className="w-6 h-6 rounded-full flex-shrink-0" style={{ background: medals[i] }} />
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0" style={{ background: c }}>
                  {getInitials(r.nombre, r.apellido)}
                </div>
                <div className="flex-1">
                  <div className="font-medium text-sm">{r.nombre} {r.apellido}</div>
                  <div className="text-xs text-white/30">{r.num_ventas} ventas · {formatEur(r.ventas_hoy)}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold" style={{ color: c }}>{r.puntos_hoy}</div>
                  <div className="text-xs text-white/30">pts</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Info restaurante */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card flex items-center gap-3">
          <Users size={20} className="text-white/30" />
          <div>
            <div className="text-xs text-white/30">Equipo</div>
            <div className="text-xl font-bold">{restaurante.empleados}</div>
            <div className="text-xs text-white/30">empleados</div>
          </div>
        </div>
        <div className="card flex items-center gap-3">
          <Building2 size={20} className="text-white/30" />
          <div>
            <div className="text-xs text-white/30">Dirección</div>
            <div className="text-sm font-medium mt-0.5">{restaurante.direccion}</div>
            <div className="text-xs text-white/30">{restaurante.zona}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Tab Equipo ────────────────────────────────────────────────────────────────
function TabEquipo({ ranking, restauranteId, router }: {
  ranking: RankingEntry[]
  restauranteId: string
  router: ReturnType<typeof useRouter>
}) {
  const empleados = EMPLEADOS_POR_RESTAURANTE[restauranteId] ?? []
  return (
    <div className="space-y-3">
      <div className="text-xs text-white/30 mb-4">{empleados.length} empleados · haz clic para ver su panel</div>
      {ranking.map((r) => {
        const c = AVATAR_COLORS[r.id] || '#888'
        const emp = empleados.find(e => e.id === r.id)
        const medals = ['linear-gradient(135deg,#FFD700,#FFA500)','linear-gradient(135deg,#C0C0C0,#909090)','linear-gradient(135deg,#CD7F32,#9A5A20)']
        return (
          <button key={r.id} onClick={() => router.push(`/empleado/${r.id}`)}
            className="w-full flex items-center gap-3 p-4 rounded-2xl transition-all hover:scale-[1.005] text-left"
            style={{ background: 'var(--dark-card)', border: '1px solid var(--dark-border)' }}>
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
              style={r.posicion <= 3 ? { background: medals[r.posicion - 1] } : { background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.4)' }}>
              {r.posicion <= 3 ? '' : r.posicion}
            </div>
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0" style={{ background: c }}>
              {getInitials(r.nombre, r.apellido)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold">{r.nombre} {r.apellido}</div>
              <div className="text-xs text-white/30 mt-0.5">{r.num_ventas} ventas hoy · {emp?.puntos_totales ?? 0} pts acumulados</div>
            </div>
            <div className="text-right flex-shrink-0">
              <div className="font-bold text-lg" style={{ color: r.posicion === 1 ? '#C9A84C' : c }}>{r.puntos_hoy}</div>
              <div className="text-xs text-white/30">pts hoy</div>
            </div>
          </button>
        )
      })}
    </div>
  )
}

// ─── Tab Objetivos ─────────────────────────────────────────────────────────────
function TabObjetivos({ productos, alcanzados }: { productos: ObjetivoProducto[]; alcanzados: number }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium">Platos del día</div>
        <span className={`text-xs px-3 py-1.5 rounded-full font-medium ${alcanzados === productos.length ? 'text-emerald-400 bg-emerald-500/10' : 'text-white/40 bg-white/7'}`}>
          {alcanzados} / {productos.length} alcanzados
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {productos.map(p => {
          const pct       = Math.min((p.actual / p.objetivo) * 100, 100)
          const alcanzado = p.actual >= p.objetivo
          return (
            <div key={p.id} className="card flex flex-col gap-2"
              style={{ borderColor: alcanzado ? 'rgba(86,201,160,0.3)' : 'var(--dark-border)', background: alcanzado ? 'rgba(86,201,160,0.04)' : undefined }}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-medium text-sm">{p.producto}</div>
                  <div className="text-xs text-white/30 mt-0.5">{p.categoria}</div>
                </div>
                {alcanzado
                  ? <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(86,201,160,0.2)' }}>
                      <Check size={12} className="text-emerald-400" />
                    </div>
                  : <div className="text-xs text-white/30 flex-shrink-0">{p.objetivo - p.actual} restantes</div>}
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold" style={{ color: alcanzado ? '#56C9A0' : p.color }}>{p.actual}</span>
                <span className="text-white/30">/ {p.objetivo} {p.unidad}</span>
              </div>
              <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${pct}%`, background: alcanzado ? '#56C9A0' : p.color }} />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
