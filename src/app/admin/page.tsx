'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  EMPLEADOS, getRankingHoy, getKPIsHoy, getObjetivos,
  getVentasMensuales, INCENTIVOS, PUJAS_HOY, AVATAR_COLORS,
  getInitials, getObjetivosProducto, RETOS_EMPLEADOS,
  getPlanInteligente,
} from '@/lib/mock-data'
import { formatEur, getEstadoObjetivo, getEstadoLabel, getEstadoColor } from '@/lib/utils'
import { RankingEntry, KPIsHoy, Incentivo, RetoEmpleado } from '@/lib/types'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
} from 'recharts'
import {
  TrendingUp, Users, CreditCard, BarChart3, Trophy, Zap,
  LogOut, Plus, X, Target, Tv, ChevronRight, Award,
  Package, Calendar, Edit3, Check, Send, ArrowUpRight,
  AlertCircle, Settings,
} from 'lucide-react'
import ChatAgent from '@/components/ChatAgent'
import Logo from '@/components/Logo'

type Tab = 'resumen' | 'objetivos' | 'incentivos' | 'pujas'

const TABS: { key: Tab; label: string; icon: React.ReactNode }[] = [
  { key: 'resumen',    label: 'Resumen',    icon: <BarChart3 size={15} /> },
  { key: 'objetivos',  label: 'Objetivos',  icon: <Target size={15} /> },
  { key: 'incentivos', label: 'Incentivos', icon: <Award size={15} /> },
  { key: 'pujas',      label: 'Pujas',      icon: <Zap size={15} /> },
]

export default function AdminPage() {
  const router = useRouter()
  const [ranking, setRanking]   = useState<RankingEntry[]>([])
  const [kpis, setKpis]         = useState<KPIsHoy>({ ventas_totales: 0, comensales_totales: 0, ticket_medio: 0, num_ventas: 0 })
  const [objetivos]             = useState(getObjetivos())
  const [ventasMes]             = useState(getVentasMensuales())
  const [tab, setTab]           = useState<Tab>('resumen')
  const [showModal, setShowModal] = useState<'incentivo' | 'reto' | null>(null)

  useEffect(() => {
    function refresh() {
      setRanking(getRankingHoy())
      setKpis(getKPIsHoy())
    }
    refresh()
    const id = setInterval(refresh, 30000)
    return () => clearInterval(id)
  }, [])

  const estadoDiario  = getEstadoObjetivo(kpis.ventas_totales, objetivos.diario.importe_objetivo)
  const ventasMes30   = ventasMes.reduce((a, v) => a + v.ventas, 0)
  const estadoMensual = getEstadoObjetivo(ventasMes30, objetivos.mensual.importe_objetivo * (new Date().getDate() / 30))

  return (
    <div className="min-h-screen" style={{ background: 'var(--dark-bg)' }}>
      {/* Header */}
      <header className="border-b px-6 py-3 flex items-center justify-between sticky top-0 z-10"
        style={{ background: 'rgba(10,10,15,0.96)', borderColor: 'var(--dark-border)', backdropFilter: 'blur(12px)' }}>
        <div className="flex items-center gap-4">
          <div>
            <Logo style={{ color: '#C9A84C', width: 90 }} />
            <div className="text-xs text-white/30">Salamanca · Panel Admin</div>
          </div>
          {/* Tabs inline en el header */}
          <nav className="hidden md:flex items-center gap-1 ml-6 bg-white/5 p-1 rounded-xl">
            {TABS.map(t => (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all
                  ${tab === t.key ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white/70'}`}>
                {t.icon} {t.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => router.push('/tv')}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all hover:bg-white/5"
            style={{ borderColor: 'var(--dark-border)', color: 'rgba(255,255,255,0.5)' }}>
            <Tv size={14} /> Vista TV
          </button>
          <div className="hidden sm:block text-right">
            <div className="text-sm font-medium">Carlos Martínez</div>
            <div className="text-xs text-white/40">Administrador</div>
          </div>
          <button onClick={() => { localStorage.removeItem('lecoco_user'); router.push('/') }}
            className="p-2 rounded-lg hover:bg-white/5 text-white/40 hover:text-white/70 transition-colors">
            <LogOut size={17} />
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Tabs mobile */}
        <div className="flex md:hidden gap-1 bg-white/5 p-1 rounded-xl mb-6">
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex-1 flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-medium transition-all
                ${tab === t.key ? 'bg-white/10 text-white' : 'text-white/40'}`}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {tab === 'resumen' && (
          <ResumenTab kpis={kpis} objetivos={objetivos} estadoDiario={estadoDiario}
            estadoMensual={estadoMensual} ventasMes={ventasMes} ranking={ranking} />
        )}
        {tab === 'objetivos' && (
          <ObjetivosTab objetivos={objetivos} />
        )}
        {tab === 'incentivos' && (
          <IncentivosTab incentivos={INCENTIVOS} retos={RETOS_EMPLEADOS}
            onNuevoIncentivo={() => setShowModal('incentivo')}
            onNuevoReto={() => setShowModal('reto')} />
        )}
        {tab === 'pujas' && <PujasTab ranking={ranking} />}
      </main>

      {showModal === 'incentivo' && <ModalIncentivo onClose={() => setShowModal(null)} />}
      {showModal === 'reto'      && <ModalReto onClose={() => setShowModal(null)} />}
      <ChatAgent />
    </div>
  )
}

// ─── RESUMEN ─────────────────────────────────────────────────────────────────

function ResumenTab({ kpis, objetivos, estadoDiario, estadoMensual, ventasMes, ranking }: {
  kpis: KPIsHoy
  objetivos: ReturnType<typeof getObjetivos>
  estadoDiario: ReturnType<typeof getEstadoObjetivo>
  estadoMensual: ReturnType<typeof getEstadoObjetivo>
  ventasMes: ReturnType<typeof getVentasMensuales>
  ranking: RankingEntry[]
}) {
  const pctDiario = Math.min((kpis.ventas_totales / objetivos.diario.importe_objetivo) * 100, 100)
  const ventasTotalesMes = ventasMes.reduce((a, v) => a + v.ventas, 0)

  return (
    <div className="space-y-5">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon={<TrendingUp size={18} />} label="Ventas hoy"     value={formatEur(kpis.ventas_totales)}         sub={`Obj: ${formatEur(objetivos.diario.importe_objetivo)}`} color="#C9A84C" />
        <KpiCard icon={<Users size={18} />}       label="Comensales"    value={String(kpis.comensales_totales)}         sub="hoy"             color="#4A9EDB" />
        <KpiCard icon={<CreditCard size={18} />}  label="Ticket medio"  value={formatEur(kpis.ticket_medio)}           sub="por comensal"    color="#56C9A0" />
        <KpiCard icon={<BarChart3 size={18} />}   label="Transacciones" value={String(kpis.num_ventas)}                sub="del día"         color="#E86B8A" />
      </div>

      {/* Objetivos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ObjetivoCard titulo="Objetivo Diario"   actual={kpis.ventas_totales} objetivo={objetivos.diario.importe_objetivo}  pct={pctDiario} estado={estadoDiario} />
        <ObjetivoCard titulo="Objetivo Mensual"  actual={ventasTotalesMes}    objetivo={objetivos.mensual.importe_objetivo}
          pct={Math.min((ventasTotalesMes / objetivos.mensual.importe_objetivo) * 100, 100)} estado={estadoMensual} />
      </div>

      {/* Gráfica + Ranking */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 card">
          <h3 className="text-sm font-medium text-white/50 mb-4">Ventas últimos 30 días</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={ventasMes} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="gv" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#C9A84C" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#C9A84C" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="fecha" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} tickLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ background: '#12121A', border: '1px solid #1E1E2E', borderRadius: 8, color: '#fff' }}
                formatter={(v) => [formatEur(Number(v)), 'Ventas']} />
              <ReferenceLine y={3200} stroke="#C9A84C" strokeDasharray="4 4" strokeOpacity={0.4} />
              <Area type="monotone" dataKey="ventas" stroke="#C9A84C" strokeWidth={2} fill="url(#gv)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <Trophy size={15} className="text-amber-400" />
            <h3 className="text-sm font-medium text-white/50">Ranking hoy</h3>
          </div>
          <div className="space-y-2.5">
            {ranking.slice(0, 5).map(r => <RankingRow key={r.id} entry={r} />)}
          </div>
        </div>
      </div>
    </div>
  )
}

function KpiCard({ icon, label, value, sub, color }: { icon: React.ReactNode; label: string; value: string; sub: string; color: string }) {
  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-3">
        <div className="p-2 rounded-lg" style={{ background: `${color}18`, color }}>{icon}</div>
        <span className="text-xs text-white/40">{label}</span>
      </div>
      <div className="text-2xl font-semibold">{value}</div>
      <div className="text-xs text-white/30 mt-1">{sub}</div>
    </div>
  )
}

function ObjetivoCard({ titulo, actual, objetivo, pct, estado }: {
  titulo: string; actual: number; objetivo: number; pct: number; estado: ReturnType<typeof getEstadoObjetivo>
}) {
  const barColor = estado === 'adelante' ? '#56C9A0' : estado === 'camino' ? '#E8A838' : '#E86B8A'
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-white/50">{titulo}</h3>
        <span className={`text-xs font-medium ${getEstadoColor(estado)}`}>{getEstadoLabel(estado)}</span>
      </div>
      <div className="flex items-end gap-2 mb-3">
        <span className="text-2xl font-semibold">{formatEur(actual)}</span>
        <span className="text-sm text-white/30 mb-0.5">/ {formatEur(objetivo)}</span>
      </div>
      <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
        <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${pct}%`, background: barColor }} />
      </div>
      <div className="text-xs text-white/30 mt-2">{Math.round(pct)}% completado</div>
    </div>
  )
}

function RankingRow({ entry }: { entry: RankingEntry }) {
  const color = AVATAR_COLORS[entry.id] || '#888'
  const pos = entry.posicion
  const medal = pos === 1 ? '#FFD700' : pos === 2 ? '#C0C0C0' : pos === 3 ? '#CD7F32' : null

  return (
    <div className="flex items-center gap-3">
      <div className="w-5 text-center">
        {medal
          ? <div className="w-5 h-5 rounded-full mx-auto" style={{ background: medal }} />
          : <span className="text-xs text-white/30">#{pos}</span>}
      </div>
      <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0" style={{ background: color }}>
        {getInitials(entry.nombre, entry.apellido)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium truncate">{entry.nombre}</div>
        <div className="text-xs text-white/30">{entry.puntos_hoy} pts</div>
      </div>
      <div className="text-xs text-white/40">{formatEur(entry.ventas_hoy)}</div>
    </div>
  )
}

// ─── OBJETIVOS ───────────────────────────────────────────────────────────────

function ObjetivosTab({ objetivos }: {
  objetivos: ReturnType<typeof getObjetivos>
}) {
  const [productosObj, setProductosObj]     = useState(getObjetivosProducto())
  const [editingMensual, setEditingMensual] = useState(false)
  const [mensualVal, setMensualVal]         = useState(String(objetivos.mensual.importe_objetivo))
  const [editingProducto, setEditingProducto] = useState<string | null>(null)
  const [editProductoVal, setEditProductoVal] = useState('')
  const [showCalendario, setShowCalendario]   = useState(false)
  const [showNuevoProducto, setShowNuevoProducto] = useState(false)
  const [nuevoProductoForm, setNuevoProductoForm] = useState<{ producto: string; categoria: string; unidad: string; objetivo: string }>({
    producto: '', categoria: 'Principales', unidad: 'platos', objetivo: '',
  })

  function saveProducto(id: string) {
    setProductosObj(prev => prev.map(p => p.id === id ? { ...p, objetivo: Number(editProductoVal) || p.objetivo } : p))
    setEditingProducto(null)
  }

  const mensualNum  = Number(mensualVal) || objetivos.mensual.importe_objetivo
  const plan        = getPlanInteligente(mensualNum)
  const pctMensual  = Math.min((plan.ventasAcumuladas / mensualNum) * 100, 100)
  const estadoMensual = getEstadoObjetivo(plan.ventasAcumuladas, mensualNum)

  const [diaSeleccionado, setDiaSeleccionado] = useState<typeof plan.dias[0] | null>(null)

  const DOW_NAMES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
  const DOW_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
  const hoy = new Date()

  // Recomendación inteligente según día de la semana
  const recomendaciones: Record<number, { razon: string; accion: string }> = {
    0: { razon: 'los domingos hay alta afluencia familiar y menús de mediodía', accion: 'refuerza el servicio de comida y promociona el menú del día' },
    1: { razon: 'los lunes son los más flojos — arranque de semana', accion: 'activa incentivos de empleados para compensar la baja demanda' },
    2: { razon: 'los martes tienen demanda moderada', accion: 'impulsa los platos premium para subir el ticket medio' },
    3: { razon: 'los miércoles repuntan las reservas de empresa', accion: 'prepara opciones de menú ejecutivo y maridaje de vinos' },
    4: { razon: 'los jueves empiezan el pico de fin de semana', accion: 'asegura stock de los platos estrella y vinos premium' },
    5: { razon: 'los viernes son el segundo día más fuerte del mes', accion: 'maximiza rotación de mesas y empuja postres y maridajes' },
    6: { razon: 'el sábado es el día de mayor facturación histórica', accion: 'activa todos los incentivos y asegura equipo completo' },
  }
  const rec = recomendaciones[hoy.getDay()]

  return (
    <>
    <div className="space-y-6">

      {/* ── Presupuesto mensual inteligente ─────────────────────── */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp size={16} className="text-white/40" />
          <h2 className="text-sm font-semibold text-white/70 uppercase tracking-wider">Presupuesto mensual</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

          {/* Card objetivo mensual + editor */}
          <div className="card col-span-1">
            <div className="flex items-center justify-between mb-1">
              <div className="text-xs text-white/40">Objetivo del mes</div>
              <Settings size={15} className="text-white/20" />
            </div>
            {editingMensual ? (
              <div className="flex items-center gap-2 mt-2">
                <span className="text-white/40 text-sm">€</span>
                <input type="number" value={mensualVal} onChange={e => setMensualVal(e.target.value)}
                  className="flex-1 bg-white/5 border rounded-xl px-3 py-2 text-lg font-semibold outline-none"
                  style={{ borderColor: 'rgba(201,168,76,0.4)' }} />
                <button onClick={() => setEditingMensual(false)}
                  className="p-2 rounded-xl bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 flex-shrink-0">
                  <Check size={15} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 mt-1">
                <span className="text-3xl font-bold">{formatEur(mensualNum)}</span>
                <button onClick={() => setEditingMensual(true)}
                  className="p-1.5 rounded-lg hover:bg-white/5 text-white/25 hover:text-white/60 transition-colors">
                  <Edit3 size={14} />
                </button>
              </div>
            )}
            <div className="h-1.5 rounded-full bg-white/5 overflow-hidden mt-3 mb-2">
              <div className="h-full rounded-full transition-all"
                style={{ width: `${pctMensual}%`, background: estadoMensual === 'adelante' ? '#56C9A0' : '#E8A838' }} />
            </div>
            <div className={`text-xs font-medium ${getEstadoColor(estadoMensual)}`}>
              {getEstadoLabel(estadoMensual)} · {Math.round(pctMensual)}%
            </div>
            <div className="text-xs text-white/30 mt-1">{formatEur(plan.ventasAcumuladas)} acumulados</div>
          </div>

          {/* Card objetivo de hoy — calculado por el sistema */}
          <div className="card col-span-1" style={{ borderColor: 'rgba(201,168,76,0.25)', background: 'rgba(201,168,76,0.03)' }}>
            <div className="flex items-center justify-between mb-1">
              <div className="text-xs text-white/40">Objetivo hoy — {DOW_NAMES[hoy.getDay()]}</div>
              <div className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(86,201,160,0.12)', color: '#56C9A0' }}>
                <Zap size={10} /> Inteligente
              </div>
            </div>
            <div className="text-3xl font-bold gold-text mt-1">{formatEur(plan.objetivoDiarioHoy)}</div>
            <div className="text-xs text-white/30 mt-0.5">
              Quedan <span className="text-white/60">{formatEur(plan.restante)}</span> para el objetivo mensual
            </div>

            {rec && (
              <div className="mt-3 p-2.5 rounded-xl text-xs leading-relaxed"
                style={{ background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.15)' }}>
                <div className="font-semibold text-amber-400 mb-1 flex items-center gap-1.5">
                  <ArrowUpRight size={12} /> Recomendación de hoy
                </div>
                <div className="text-white/60">
                  Hoy toca vender <span className="text-amber-400 font-medium">{formatEur(plan.objetivoDiarioHoy)}</span> porque {rec.razon}. <span className="text-white/50">{rec.accion.charAt(0).toUpperCase() + rec.accion.slice(1)}.</span>
                </div>
              </div>
            )}

            <button onClick={() => setShowCalendario(v => !v)}
              className="mt-3 text-xs flex items-center gap-1 text-white/30 hover:text-white/60 transition-colors">
              <Calendar size={12} />
              {showCalendario ? 'Ocultar' : 'Ver'} plan del mes
              <ChevronRight size={11} className={`transition-transform ${showCalendario ? 'rotate-90' : ''}`} />
            </button>
          </div>

          {/* Card pesos por día de la semana */}
          <div className="card col-span-1">
            <div className="text-xs text-white/40 mb-3">Peso por día de la semana</div>
            <div className="space-y-1.5">
              {['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].map((label, i) => {
                const dow  = (i + 1) % 7   // Lun=1...Dom=0
                const w    = plan.dowWeights[dow]
                const pct  = Math.round(w * 100)
                const isHoy = hoy.getDay() === dow
                return (
                  <div key={label} className="flex items-center gap-2">
                    <div className={`text-xs w-7 flex-shrink-0 ${isHoy ? 'text-amber-400 font-semibold' : 'text-white/40'}`}>{label}</div>
                    <div className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <div className="h-full rounded-full"
                        style={{ width: `${pct * 5}%`, background: isHoy ? '#C9A84C' : 'rgba(255,255,255,0.2)' }} />
                    </div>
                    <div className={`text-xs w-8 text-right flex-shrink-0 ${isHoy ? 'text-amber-400 font-medium' : 'text-white/30'}`}>{pct}%</div>
                  </div>
                )
              })}
            </div>
            <div className="text-xs text-white/20 mt-3">Calculado a partir de ventas históricas</div>
          </div>
        </div>

        {/* Calendario del mes (expandible) */}
        {showCalendario && (
          <div className="card mt-4">
            <div className="flex items-center gap-2 mb-4">
              <Calendar size={15} className="text-white/40" />
              <span className="text-sm font-medium text-white/60">
                Plan día a día — {hoy.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center mb-1">
              {['L','M','X','J','V','S','D'].map(d => (
                <div key={d} className="text-xs text-white/20 py-1">{d}</div>
              ))}
            </div>
            {/* Blank offset cells so the 1st lands on the right column */}
            {(() => {
              const firstDow = new Date(hoy.getFullYear(), hoy.getMonth(), 1).getDay()
              const offset   = firstDow === 0 ? 6 : firstDow - 1
              const cells    = [
                ...Array(offset).fill(null),
                ...plan.dias,
              ]
              const rows: (typeof plan.dias[0] | null)[][] = []
              for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7) as any)
              return rows.map((row, ri) => (
                <div key={ri} className="grid grid-cols-7 gap-1 mb-1">
                  {row.map((dia, ci) => {
                    if (!dia) return <div key={ci} />
                    const isToday = dia.esHoy
                    const isPast  = dia.esPasado
                    const pct     = dia.ventas ? Math.min((dia.ventas / dia.objetivo) * 100, 100) : null
                    const estado  = pct != null ? (pct >= 105 ? 'adelante' : pct >= 85 ? 'camino' : 'detras') : null
                    const dotColor = estado === 'adelante' ? '#56C9A0' : estado === 'camino' ? '#E8A838' : estado === 'detras' ? '#E86B8A' : '#C9A84C'

                    return (
                      <button key={ci}
                        onClick={() => (isPast || isToday) ? setDiaSeleccionado(dia) : undefined}
                        className="flex flex-col items-center justify-center rounded-lg py-1.5 px-0.5 text-center transition-all"
                        style={{
                          background: isToday ? 'rgba(201,168,76,0.15)' : isPast ? 'rgba(255,255,255,0.03)' : 'transparent',
                          border: `1px solid ${isToday ? 'rgba(201,168,76,0.4)' : 'transparent'}`,
                          cursor: (isPast || isToday) ? 'pointer' : 'default',
                        }}
                        onMouseEnter={e => { if (isPast || isToday) (e.currentTarget as HTMLElement).style.background = isToday ? 'rgba(201,168,76,0.22)' : 'rgba(255,255,255,0.07)' }}
                        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = isToday ? 'rgba(201,168,76,0.15)' : isPast ? 'rgba(255,255,255,0.03)' : 'transparent' }}>
                        <div className={`text-xs font-medium ${isToday ? 'text-amber-400' : isPast ? 'text-white/40' : 'text-white/60'}`}>
                          {new Date(dia.fecha).getDate()}
                        </div>
                        <div className="text-xs mt-0.5" style={{ fontSize: 9, color: isToday ? '#C9A84C' : 'rgba(255,255,255,0.25)' }}>
                          {Math.round(dia.objetivo / 1000)}k
                        </div>
                        {isPast && pct !== null && (
                          <div className="w-1.5 h-1.5 rounded-full mt-0.5" style={{ background: dotColor }} />
                        )}
                      </button>
                    )
                  })}
                </div>
              ))
            })()}
            <div className="flex items-center gap-4 mt-3 text-xs text-white/30">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full inline-block bg-emerald-400" /> Superado</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full inline-block bg-amber-400" /> En camino</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full inline-block bg-rose-400" /> Por debajo</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full inline-block" style={{ background: '#C9A84C' }} /> Planificado</span>
            </div>
          </div>
        )}
      </section>

      {/* ── Objetivos por producto ──────────────────────────────── */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Package size={16} className="text-white/40" />
            <h2 className="text-sm font-semibold text-white/70 uppercase tracking-wider">Objetivos por producto — hoy</h2>
            <span className="text-xs text-white/30">{productosObj.filter(p => p.actual >= p.objetivo).length}/{productosObj.length} alcanzados</span>
          </div>
          <button
            onClick={() => setShowNuevoProducto(v => !v)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all"
            style={{ background: showNuevoProducto ? 'rgba(201,168,76,0.15)' : 'rgba(255,255,255,0.06)', color: showNuevoProducto ? '#C9A84C' : 'rgba(255,255,255,0.5)', border: `1px solid ${showNuevoProducto ? 'rgba(201,168,76,0.3)' : 'transparent'}` }}>
            <Plus size={13} /> Añadir objetivo
          </button>
        </div>

        {/* Formulario inline añadir objetivo */}
        {showNuevoProducto && (
          <div className="card mb-4" style={{ borderColor: 'rgba(201,168,76,0.25)', background: 'rgba(201,168,76,0.03)' }}>
            <div className="text-sm font-medium mb-4 flex items-center gap-2">
              <Plus size={14} className="text-amber-400" />
              Nuevo objetivo de plato
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="md:col-span-2">
                <label className="text-xs text-white/40 mb-1.5 block">Nombre del plato</label>
                <input value={nuevoProductoForm.producto}
                  onChange={e => setNuevoProductoForm(f => ({ ...f, producto: e.target.value }))}
                  className="w-full bg-white/5 border rounded-xl px-3 py-2 text-sm outline-none focus:border-amber-500/40"
                  style={{ borderColor: 'var(--dark-border)' }}
                  placeholder="Ej: Risotto de boletus" />
              </div>
              <div>
                <label className="text-xs text-white/40 mb-1.5 block">Categoría</label>
                <select value={nuevoProductoForm.categoria}
                  onChange={e => setNuevoProductoForm(f => ({ ...f, categoria: e.target.value }))}
                  className="w-full bg-white/5 border rounded-xl px-3 py-2 text-sm outline-none"
                  style={{ borderColor: 'var(--dark-border)', background: 'var(--dark-surface)' }}>
                  <option>Entrantes</option>
                  <option>Principales</option>
                  <option>Postres</option>
                  <option>Bebidas</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-white/40 mb-1.5 block">Unidad</label>
                <select value={nuevoProductoForm.unidad}
                  onChange={e => setNuevoProductoForm(f => ({ ...f, unidad: e.target.value }))}
                  className="w-full bg-white/5 border rounded-xl px-3 py-2 text-sm outline-none"
                  style={{ borderColor: 'var(--dark-border)', background: 'var(--dark-surface)' }}>
                  <option>raciones</option>
                  <option>platos</option>
                  <option>botellas</option>
                  <option>copas</option>
                  <option>unidades</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-white/40 mb-1.5 block">Objetivo (cantidad)</label>
                <input type="number" min={1} value={nuevoProductoForm.objetivo}
                  onChange={e => setNuevoProductoForm(f => ({ ...f, objetivo: e.target.value }))}
                  className="w-full bg-white/5 border rounded-xl px-3 py-2 text-sm outline-none focus:border-amber-500/40"
                  style={{ borderColor: 'var(--dark-border)' }}
                  placeholder="50" />
              </div>
            </div>
            <div className="flex items-center gap-3 mt-4">
              <button
                onClick={() => {
                  if (!nuevoProductoForm.producto || !nuevoProductoForm.objetivo) return
                  const PALETTE = ['#C9A84C','#4A9EDB','#E86B8A','#56C9A0','#A878E8','#E88F56','#58C4C4','#E8A838']
                  setProductosObj(prev => [...prev, {
                    id: String(Date.now()),
                    producto: nuevoProductoForm.producto,
                    categoria: nuevoProductoForm.categoria,
                    objetivo: Number(nuevoProductoForm.objetivo),
                    actual: 0,
                    unidad: nuevoProductoForm.unidad,
                    color: PALETTE[prev.length % PALETTE.length],
                  }])
                  setNuevoProductoForm({ producto: '', categoria: 'Principales', unidad: 'platos', objetivo: '' })
                  setShowNuevoProducto(false)
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all hover:opacity-90"
                style={{ background: 'linear-gradient(135deg,#C9A84C,#E8C97A)', color: '#0A0A0F' }}>
                <Check size={14} /> Añadir objetivo
              </button>
              <button onClick={() => setShowNuevoProducto(false)}
                className="px-4 py-2 rounded-xl text-sm text-white/40 hover:text-white/70 hover:bg-white/5 transition-all">
                Cancelar
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {productosObj.map(p => {
            const pct      = Math.min((p.actual / p.objetivo) * 100, 100)
            const alcanzado = p.actual >= p.objetivo
            const editing   = editingProducto === p.id

            return (
              <div key={p.id} className="card-sm flex flex-col gap-2"
                style={{ borderColor: alcanzado ? `${p.color}40` : 'var(--dark-border)' }}>
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{p.producto}</div>
                    <div className="text-xs text-white/30">{p.categoria}</div>
                  </div>
                  <div className="flex items-center gap-1.5 ml-3 flex-shrink-0">
                    {alcanzado && <Check size={13} className="text-emerald-400" />}
                    {editing ? (
                      <div className="flex items-center gap-1">
                        <input type="number" value={editProductoVal}
                          onChange={e => setEditProductoVal(e.target.value)}
                          className="w-14 bg-white/5 border rounded-lg px-2 py-0.5 text-xs outline-none text-center"
                          style={{ borderColor: '#C9A84C50' }} />
                        <button onClick={() => saveProducto(p.id)} className="p-1 rounded bg-amber-500/20 text-amber-400"><Check size={11} /></button>
                        <button onClick={() => setEditingProducto(null)} className="p-1 rounded hover:bg-white/5 text-white/30"><X size={11} /></button>
                      </div>
                    ) : (
                      <button onClick={() => { setEditingProducto(p.id); setEditProductoVal(String(p.objetivo)) }}
                        className="p-1 rounded hover:bg-white/5 text-white/20 hover:text-white/50">
                        <Edit3 size={12} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, background: alcanzado ? '#56C9A0' : p.color }} />
                  </div>
                  <div className="text-xs text-white/50 flex-shrink-0 w-24 text-right">
                    <span className="font-medium" style={{ color: alcanzado ? '#56C9A0' : p.color }}>{p.actual}</span>
                    <span className="text-white/30"> / {p.objetivo} {p.unidad}</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>

    {/* Modal histórico día */}
    {diaSeleccionado && (
      <ModalHistoricoDia dia={diaSeleccionado} dowShort={DOW_SHORT} onClose={() => setDiaSeleccionado(null)} />
    )}
  </>
  )
}

// ─── MODAL HISTÓRICO DÍA ─────────────────────────────────────────────────────

function ModalHistoricoDia({ dia, dowShort, onClose }: {
  dia: { fecha: string; dow: number; label: string; objetivo: number; esPasado: boolean; esHoy: boolean; ventas?: number; pct?: number }
  dowShort: string[]
  onClose: () => void
}) {
  const fecha   = new Date(dia.fecha)
  const ventas  = dia.ventas ?? Math.round(dia.objetivo * 0.92)
  const pct     = Math.round((ventas / dia.objetivo) * 100)
  const superado = ventas >= dia.objetivo

  // Datos históricos simulados para ese día
  const seed = fecha.getDate() * 7 + dia.dow
  const comensales = Math.round(ventas / 22.5)
  const ticketMedio = (ventas / Math.max(comensales, 1)).toFixed(2)
  const numVentas = Math.round(comensales * 0.9)

  const topProductos = [
    { nombre: 'Croquetas de jamón ibérico', unidades: 8 + (seed % 12), categoria: 'Entrantes' },
    { nombre: 'Solomillo con foie',         unidades: 4 + (seed % 6),  categoria: 'Principales' },
    { nombre: 'Dorada a la sal',            unidades: 3 + (seed % 5),  categoria: 'Principales' },
    { nombre: 'Tarta de queso La Viña',     unidades: 6 + (seed % 8),  categoria: 'Postres' },
    { nombre: 'Botella Vega Sicilia',       unidades: 1 + (seed % 3),  categoria: 'Bebidas' },
  ]

  const turnoComida = Math.round(ventas * 0.55)
  const turnoCena   = ventas - turnoComida

  const empleados = [
    { nombre: 'Isabel S.',  ventas: Math.round(ventas * 0.19) },
    { nombre: 'Lucía G.',   ventas: Math.round(ventas * 0.16) },
    { nombre: 'Sofía F.',   ventas: Math.round(ventas * 0.15) },
    { nombre: 'Elena D.',   ventas: Math.round(ventas * 0.13) },
    { nombre: 'Javier M.',  ventas: Math.round(ventas * 0.12) },
  ]

  const barColor = superado ? '#56C9A0' : pct >= 85 ? '#E8A838' : '#E86B8A'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.75)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="card w-full max-w-xl max-h-[85vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between mb-5">
          <div>
            <div className="text-xs text-white/30 uppercase tracking-wider mb-1">
              {dowShort[fecha.getDay()]} · {dia.esHoy ? 'Hoy' : `${fecha.getDate()} de ${fecha.toLocaleDateString('es-ES', { month: 'long' })}`}
            </div>
            <h2 className="text-xl font-semibold">{dia.esHoy ? 'Resumen del día (en curso)' : 'Histórico del día'}</h2>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-white/5 rounded-lg text-white/40"><X size={18} /></button>
        </div>

        {/* KPIs rápidos */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          <div className="card-sm text-center">
            <div className="text-xs text-white/30 mb-1">Facturación</div>
            <div className="text-lg font-bold" style={{ color: barColor }}>{formatEur(ventas)}</div>
            <div className="text-xs text-white/30 mt-0.5">Obj: {formatEur(dia.objetivo)}</div>
          </div>
          <div className="card-sm text-center">
            <div className="text-xs text-white/30 mb-1">Comensales</div>
            <div className="text-lg font-bold">{comensales}</div>
            <div className="text-xs text-white/30 mt-0.5">{numVentas} tickets</div>
          </div>
          <div className="card-sm text-center">
            <div className="text-xs text-white/30 mb-1">Ticket medio</div>
            <div className="text-lg font-bold">{formatEur(Number(ticketMedio))}</div>
            <div className="text-xs text-white/30 mt-0.5">por comensal</div>
          </div>
        </div>

        {/* Barra progreso vs objetivo */}
        <div className="mb-5">
          <div className="flex justify-between text-xs text-white/40 mb-1.5">
            <span>Cumplimiento del objetivo</span>
            <span className="font-medium" style={{ color: barColor }}>{pct}%</span>
          </div>
          <div className="h-2 rounded-full bg-white/5 overflow-hidden">
            <div className="h-full rounded-full" style={{ width: `${Math.min(pct, 100)}%`, background: barColor }} />
          </div>
          {superado && (
            <div className="text-xs text-emerald-400 mt-1.5 flex items-center gap-1">
              <Check size={11} /> Objetivo superado en {formatEur(ventas - dia.objetivo)}
            </div>
          )}
        </div>

        {/* Comida vs Cena */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="card-sm">
            <div className="text-xs text-white/30 mb-1">Turno comida</div>
            <div className="text-base font-semibold gold-text">{formatEur(turnoComida)}</div>
            <div className="text-xs text-white/25 mt-0.5">{Math.round(pct * 0.55)}% del día</div>
          </div>
          <div className="card-sm">
            <div className="text-xs text-white/30 mb-1">Turno cena</div>
            <div className="text-base font-semibold">{formatEur(turnoCena)}</div>
            <div className="text-xs text-white/25 mt-0.5">{Math.round(pct * 0.45)}% del día</div>
          </div>
        </div>

        {/* Top productos */}
        <div className="mb-5">
          <div className="text-xs text-white/40 uppercase tracking-wider mb-3">Top platos del día</div>
          <div className="space-y-2">
            {topProductos.map((p, i) => (
              <div key={i} className="flex items-center gap-3 text-sm">
                <div className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                  style={{ background: i < 3 ? 'rgba(201,168,76,0.2)' : 'rgba(255,255,255,0.07)', color: i < 3 ? '#C9A84C' : 'rgba(255,255,255,0.3)' }}>
                  {i + 1}
                </div>
                <span className="flex-1 truncate text-white/80">{p.nombre}</span>
                <span className="text-xs text-white/30 flex-shrink-0">{p.categoria}</span>
                <span className="text-sm font-semibold flex-shrink-0 w-8 text-right gold-text">{p.unidades}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Ranking empleados ese día */}
        <div>
          <div className="text-xs text-white/40 uppercase tracking-wider mb-3">Ranking de empleados</div>
          <div className="space-y-2">
            {empleados.map((e, i) => {
              const empPct = (e.ventas / ventas) * 100
              return (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-5 text-xs text-center text-white/30">#{i + 1}</div>
                  <div className="flex-1">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-white/80">{e.nombre}</span>
                      <span className="text-white/50">{formatEur(e.ventas)}</span>
                    </div>
                    <div className="h-1 rounded-full bg-white/5 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${empPct}%`, background: 'rgba(201,168,76,0.6)' }} />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── INCENTIVOS ──────────────────────────────────────────────────────────────

function IncentivosTab({ incentivos, retos, onNuevoIncentivo, onNuevoReto }: {
  incentivos: Incentivo[]
  retos: RetoEmpleado[]
  onNuevoIncentivo: () => void
  onNuevoReto: () => void
}) {
  const [subTab, setSubTab] = useState<'incentivos' | 'retos'>('incentivos')

  return (
    <div className="space-y-5">
      {/* Sub-tabs */}
      <div className="flex items-center justify-between">
        <div className="flex gap-1 bg-white/5 p-1 rounded-xl">
          <button onClick={() => setSubTab('incentivos')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${subTab === 'incentivos' ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white/60'}`}>
            Incentivos generales
          </button>
          <button onClick={() => setSubTab('retos')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${subTab === 'retos' ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white/60'}`}>
            Retos a empleados
          </button>
        </div>
        <button
          onClick={subTab === 'incentivos' ? onNuevoIncentivo : onNuevoReto}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all hover:opacity-90"
          style={{ background: 'linear-gradient(135deg, #C9A84C, #E8C97A)', color: '#0A0A0F' }}>
          <Plus size={15} /> {subTab === 'incentivos' ? 'Nuevo incentivo' : 'Lanzar reto'}
        </button>
      </div>

      {subTab === 'incentivos' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {incentivos.map(inc => <IncentivoCard key={inc.id} incentivo={inc} />)}
          </div>

          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <Trophy size={15} className="text-amber-400" />
              <h3 className="text-sm font-medium text-white/50">Progreso empleados — Rey del Mes</h3>
            </div>
            <div className="space-y-3">
              {EMPLEADOS.map(emp => {
                const pct = Math.min((emp.puntos_totales / 5000) * 100, 100)
                return (
                  <div key={emp.id}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-white/80">{emp.nombre} {emp.apellido}</span>
                      <span className="text-white/40 text-xs">{emp.puntos_totales} / 5000 pts</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #C9A84C, #E8C97A)' }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </>
      )}

      {subTab === 'retos' && (
        <div className="space-y-4">
          {retos.map(reto => <RetoCard key={reto.id} reto={reto} />)}
        </div>
      )}
    </div>
  )
}

function IncentivoCard({ incentivo }: { incentivo: Incentivo }) {
  return (
    <div className="card" style={{ borderColor: 'rgba(201,168,76,0.15)' }}>
      <div className="flex items-start justify-between mb-3">
        <h3 className="font-medium text-sm">{incentivo.titulo}</h3>
        <span className={`text-xs px-2 py-0.5 rounded-full ${incentivo.tipo === 'individual' ? 'bg-blue-500/15 text-blue-400' : 'bg-emerald-500/15 text-emerald-400'}`}>
          {incentivo.tipo}
        </span>
      </div>
      <p className="text-xs text-white/40 mb-4 leading-relaxed">{incentivo.descripcion}</p>
      <div className="border-t pt-3 flex justify-between" style={{ borderColor: 'var(--dark-border)' }}>
        <div>
          <div className="text-xs text-white/30">Objetivo</div>
          <div className="text-sm font-medium gold-text">{incentivo.objetivo_puntos} pts</div>
        </div>
        <div className="text-right">
          <div className="text-xs text-white/30">Recompensa</div>
          <div className="text-sm font-medium">{incentivo.recompensa}</div>
        </div>
      </div>
    </div>
  )
}

function RetoCard({ reto }: { reto: RetoEmpleado }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <div className="card" style={{ borderColor: 'rgba(107,142,232,0.2)' }}>
      <div className="flex items-start justify-between mb-2">
        <div>
          <h3 className="font-medium text-sm">{reto.titulo}</h3>
          <p className="text-xs text-white/40 mt-1">{reto.descripcion}</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0 ml-3">
          <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400">Activo</span>
          <button onClick={() => setExpanded(v => !v)} className="p-1 rounded hover:bg-white/5 text-white/30">
            <ChevronRight size={15} className={`transition-transform ${expanded ? 'rotate-90' : ''}`} />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-4 text-xs text-white/40 mt-3 pt-3 border-t" style={{ borderColor: 'var(--dark-border)' }}>
        <span>Obj: <span className="text-white/70 font-medium">{reto.objetivo_valor} {reto.unidad}</span></span>
        <span>Recompensa: <span className="text-amber-400 font-medium">{reto.recompensa}</span></span>
        <span className="ml-auto">{reto.destinatarios.length} empleados</span>
      </div>

      {expanded && (
        <div className="mt-4 space-y-2">
          {reto.progreso.map(p => {
            const pct = Math.min((p.progreso / p.objetivo) * 100, 100)
            return (
              <div key={p.empleado_id}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-white/70">{p.nombre} {p.apellido}</span>
                  <span className="text-white/40">{p.progreso}/{p.objetivo} {reto.unidad}</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: pct >= 100 ? '#56C9A0' : '#6B8EE8' }} />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ─── PUJAS ───────────────────────────────────────────────────────────────────

function PujasTab({ ranking }: { ranking: RankingEntry[] }) {
  const lider = ranking[0]

  const pujasPorFavorito = PUJAS_HOY.reduce<Record<string, { count: number; total: number }>>((acc, p) => {
    if (!acc[p.favorito_id]) acc[p.favorito_id] = { count: 0, total: 0 }
    acc[p.favorito_id].count++
    acc[p.favorito_id].total += p.puntos_apostados
    return acc
  }, {})

  const maxTotal = Math.max(...Object.values(pujasPorFavorito).map(v => v.total))

  return (
    <div className="space-y-5">
      <div className="card" style={{ background: 'linear-gradient(135deg, rgba(201,168,76,0.08), transparent)', borderColor: 'rgba(201,168,76,0.2)' }}>
        <div className="flex items-center gap-3 mb-2">
          <Zap size={18} className="text-amber-400" />
          <h2 className="font-semibold">Sistema de Pujas — Hoy</h2>
        </div>
        <p className="text-sm text-white/40">Los empleados apuestan puntos a quién ganará el ranking. El ganador multiplica sus puntos apostados.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Apoyos */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 size={15} className="text-white/40" />
            <h3 className="text-sm font-medium text-white/50">Distribución de apoyos</h3>
          </div>
          <div className="space-y-3">
            {EMPLEADOS.map(emp => {
              const d = pujasPorFavorito[emp.id]
              if (!d) return null
              const pct = (d.total / maxTotal) * 100
              return (
                <div key={emp.id} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                    style={{ background: AVATAR_COLORS[emp.id] }}>
                    {getInitials(emp.nombre, emp.apellido)}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-white/80">{emp.nombre}</span>
                      <span className="text-white/40">{d.count} apuestas · {d.total} pts</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: AVATAR_COLORS[emp.id] }} />
                    </div>
                  </div>
                </div>
              )
            }).filter(Boolean)}
          </div>
        </div>

        {/* Detalle pujas */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <ArrowUpRight size={15} className="text-white/40" />
            <h3 className="text-sm font-medium text-white/50">Registro de pujas</h3>
          </div>
          <div className="space-y-2">
            {PUJAS_HOY.map(puja => {
              const apostador = EMPLEADOS.find(e => e.id === puja.apostador_id)
              const favorito  = EMPLEADOS.find(e => e.id === puja.favorito_id)
              if (!apostador || !favorito) return null
              return (
                <div key={puja.id} className="flex items-center gap-2 py-2 border-b text-sm last:border-0" style={{ borderColor: 'var(--dark-border)' }}>
                  <span className="text-white/60">{apostador.nombre}</span>
                  <ChevronRight size={12} className="text-white/20" />
                  <span className="gold-text font-medium flex-1">{favorito.nombre}</span>
                  <span className="text-xs text-white/40 bg-white/5 px-2 py-0.5 rounded-full">{puja.puntos_apostados} pts</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {lider && (
        <div className="card text-center py-8" style={{ borderColor: 'rgba(201,168,76,0.3)' }}>
          <div className="flex items-center justify-center mb-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'rgba(201,168,76,0.15)' }}>
              <Trophy size={20} className="text-amber-400" />
            </div>
          </div>
          <div className="text-xs text-white/40 mb-1 uppercase tracking-wider">Líder actual</div>
          <div className="text-2xl font-semibold gold-text">{lider.nombre} {lider.apellido}</div>
          <div className="text-sm text-white/40 mt-1">{lider.puntos_hoy} puntos · {formatEur(lider.ventas_hoy)} en ventas</div>
        </div>
      )}
    </div>
  )
}

// ─── MODALES ─────────────────────────────────────────────────────────────────

function ModalBase({ titulo, onClose, children }: { titulo: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.75)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="card w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold">{titulo}</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-white/5 rounded-lg text-white/40"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs text-white/40 mb-1.5 block">{label}</label>
      {children}
    </div>
  )
}

const inputCls = "w-full bg-white/5 border rounded-xl px-3 py-2.5 text-sm outline-none focus:border-amber-500/40 transition-colors"
const inputStyle = { borderColor: 'var(--dark-border)' }

function ModalIncentivo({ onClose }: { onClose: () => void }) {
  return (
    <ModalBase titulo="Nuevo incentivo" onClose={onClose}>
      <div className="space-y-4">
        <Field label="Título">
          <input className={inputCls} style={inputStyle} placeholder="Ej: Campeón de ventas" />
        </Field>
        <Field label="Descripción">
          <textarea className={`${inputCls} resize-none`} style={inputStyle} rows={3} placeholder="Describe el reto..." />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Tipo">
            <select className={inputCls} style={{ ...inputStyle, background: 'var(--dark-surface)' }}>
              <option value="individual">Individual</option>
              <option value="equipo">Equipo</option>
            </select>
          </Field>
          <Field label="Objetivo (puntos)">
            <input type="number" className={inputCls} style={inputStyle} placeholder="500" />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Fecha inicio">
            <input type="date" className={inputCls} style={{ ...inputStyle, background: 'var(--dark-surface)' }} />
          </Field>
          <Field label="Fecha fin">
            <input type="date" className={inputCls} style={{ ...inputStyle, background: 'var(--dark-surface)' }} />
          </Field>
        </div>
        <Field label="Recompensa">
          <input className={inputCls} style={inputStyle} placeholder="Ej: Bono 50€ + día libre" />
        </Field>
        <button onClick={onClose}
          className="w-full py-3 rounded-xl font-medium text-sm transition-opacity hover:opacity-90"
          style={{ background: 'linear-gradient(135deg, #C9A84C, #E8C97A)', color: '#0A0A0F' }}>
          Crear incentivo
        </button>
      </div>
    </ModalBase>
  )
}

function ModalReto({ onClose }: { onClose: () => void }) {
  const [destinatarios, setDestinatarios] = useState<string[]>([])

  function toggle(id: string) {
    setDestinatarios(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  const todos = destinatarios.length === EMPLEADOS.length

  return (
    <ModalBase titulo="Lanzar reto a empleados" onClose={onClose}>
      <div className="space-y-4">
        <div className="flex items-start gap-3 p-3 rounded-xl text-sm" style={{ background: 'rgba(107,142,232,0.08)', border: '1px solid rgba(107,142,232,0.2)' }}>
          <AlertCircle size={15} className="text-indigo-400 mt-0.5 flex-shrink-0" />
          <span className="text-white/60">El reto aparecerá en el panel del empleado con el progreso en tiempo real.</span>
        </div>
        <Field label="Nombre del reto">
          <input className={inputCls} style={inputStyle} placeholder="Ej: Especialista en vinos" />
        </Field>
        <Field label="Descripción">
          <textarea className={`${inputCls} resize-none`} style={inputStyle} rows={2} placeholder="Ej: Vende 5 botellas de vino premium hoy" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Objetivo">
            <input type="number" className={inputCls} style={inputStyle} placeholder="5" />
          </Field>
          <Field label="Unidad">
            <input className={inputCls} style={inputStyle} placeholder="botellas, platos, raciones..." />
          </Field>
        </div>
        <Field label="Recompensa">
          <input className={inputCls} style={inputStyle} placeholder="Ej: 200 puntos + bono 25€" />
        </Field>
        <Field label="Destinatarios">
          <div className="space-y-1.5 mt-1">
            <button onClick={() => setDestinatarios(todos ? [] : EMPLEADOS.map(e => e.id))}
              className="text-xs text-amber-400 hover:text-amber-300 transition-colors mb-1 flex items-center gap-1">
              <Check size={12} /> {todos ? 'Deseleccionar todos' : 'Seleccionar todos'}
            </button>
            <div className="grid grid-cols-2 gap-2">
              {EMPLEADOS.map(emp => (
                <button key={emp.id} onClick={() => toggle(emp.id)}
                  className={`flex items-center gap-2 p-2 rounded-lg text-sm transition-all text-left ${destinatarios.includes(emp.id) ? 'bg-amber-500/15 border-amber-500/30' : 'bg-white/3 hover:bg-white/5 border-transparent'}`}
                  style={{ border: '1px solid', borderColor: destinatarios.includes(emp.id) ? 'rgba(201,168,76,0.3)' : 'var(--dark-border)' }}>
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                    style={{ background: AVATAR_COLORS[emp.id] }}>
                    {emp.nombre[0]}
                  </div>
                  <span className="text-xs text-white/80 truncate">{emp.nombre}</span>
                </button>
              ))}
            </div>
          </div>
        </Field>
        <button onClick={onClose}
          className="w-full py-3 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-opacity hover:opacity-90 disabled:opacity-40"
          disabled={destinatarios.length === 0}
          style={{ background: destinatarios.length ? 'linear-gradient(135deg, #C9A84C, #E8C97A)' : 'rgba(255,255,255,0.1)', color: destinatarios.length ? '#0A0A0F' : '#fff' }}>
          <Send size={15} /> Lanzar reto a {destinatarios.length} empleado{destinatarios.length !== 1 ? 's' : ''}
        </button>
      </div>
    </ModalBase>
  )
}
