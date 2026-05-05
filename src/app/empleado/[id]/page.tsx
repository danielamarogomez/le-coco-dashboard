'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import {
  TODOS_EMPLEADOS, getRankingHoy,
  INCENTIVOS, PUJAS_HOY, AVATAR_COLORS, getInitials,
} from '@/lib/mock-data'
import { formatEur } from '@/lib/utils'
import { RankingEntry } from '@/lib/types'
import {
  LayoutDashboard, Trophy, Gift, Zap, LogOut,
  Star, ChevronRight, Check, TrendingUp, Users,
} from 'lucide-react'
import ChatAgent from '@/components/ChatAgent'
import Logo from '@/components/Logo'

type Tab = 'inicio' | 'ranking' | 'incentivos' | 'puja'

const NAV: { key: Tab; label: string; icon: React.ReactNode }[] = [
  { key: 'inicio',     label: 'Inicio',     icon: <LayoutDashboard size={18} /> },
  { key: 'ranking',    label: 'Ranking',    icon: <Trophy size={18} /> },
  { key: 'incentivos', label: 'Incentivos', icon: <Gift size={18} /> },
  { key: 'puja',       label: 'Puja',       icon: <Zap size={18} /> },
]

export default function EmpleadoPage() {
  const router  = useRouter()
  const params  = useParams()
  const [ranking, setRanking]           = useState<RankingEntry[]>([])
  const [tab, setTab]                   = useState<Tab>('inicio')
  const [pujaConfirmada, setPujaConf]   = useState(false)
  const [pujaFavorito, setPujaFavorito] = useState<string | null>(null)
  const [pujasPuntos, setPujasPuntos]   = useState(25)

  const emp = TODOS_EMPLEADOS.find(e => e.id === params.id)

  useEffect(() => {
    if (!emp) { router.push('/'); return }
    function refresh() { setRanking(getRankingHoy()) }
    refresh()
    const id = setInterval(refresh, 30000)
    return () => clearInterval(id)
  }, [emp, router])

  if (!emp) return null

  const miRanking      = ranking.find(r => r.id === emp.id)
  const pujaPreviaHoy  = PUJAS_HOY.find(p => p.apostador_id === emp.id)
  const yaPujó         = !!pujaPreviaHoy || pujaConfirmada
  const color          = AVATAR_COLORS[emp.id] || '#888'
  const puntosSemana   = Math.round(emp.puntos_totales * 0.22)

  function enviarPuja(fId: string, pts: number) {
    setPujaFavorito(fId)
    setPujasPuntos(pts)
    setPujaConf(true)
    setTab('inicio')
  }

  function logout() {
    localStorage.removeItem('lecoco_user')
    router.push('/')
  }

  const activeBetEmpId = pujaPreviaHoy?.favorito_id ?? pujaFavorito
  const activeBetPts   = pujaPreviaHoy?.puntos_apostados ?? pujasPuntos

  return (
    <div className="min-h-screen flex flex-col lg:flex-row" style={{ background: 'var(--dark-bg)' }}>

      {/* ── SIDEBAR (desktop) ───────────────────────────────────── */}
      <aside className="hidden lg:flex flex-col w-64 flex-shrink-0 border-r py-8 px-4"
        style={{ borderColor: 'var(--dark-border)', background: 'var(--dark-card)' }}>

        {/* Logo + restaurante */}
        <div className="px-3 mb-8">
          <Logo style={{ color: '#C9A84C', width: 90 }} />
          <div className="text-xs text-white/30 mt-0.5">Salamanca</div>
        </div>

        {/* Avatar */}
        <div className="flex flex-col items-center px-3 mb-8 pb-8 border-b" style={{ borderColor: 'var(--dark-border)' }}>
          <div className="w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold text-white mb-3"
            style={{ background: color }}>
            {getInitials(emp.nombre, emp.apellido)}
          </div>
          <div className="font-semibold text-center">{emp.nombre} {emp.apellido}</div>
          {miRanking && (
            <div className="text-xs text-white/40 mt-1">
              Posición #{miRanking.posicion} · {miRanking.puntos_hoy} pts hoy
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex flex-col gap-1 flex-1">
          {NAV.map(n => (
            <button key={n.key} onClick={() => setTab(n.key)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left
                ${tab === n.key ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white/70 hover:bg-white/5'}`}>
              <span style={{ color: tab === n.key ? color : undefined }}>{n.icon}</span>
              {n.label}
              {n.key === 'puja' && !yaPujó && (
                <span className="ml-auto w-2 h-2 rounded-full bg-amber-400" />
              )}
            </button>
          ))}
        </nav>

        <button onClick={logout} className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-white/30 hover:text-white/60 hover:bg-white/5 transition-all mt-4">
          <LogOut size={16} /> Salir
        </button>
      </aside>

      {/* ── MAIN ────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-h-screen lg:min-h-0">

        {/* Mobile header */}
        <header className="lg:hidden flex items-center justify-between px-4 py-3 border-b flex-shrink-0"
          style={{ borderColor: 'var(--dark-border)', background: 'var(--dark-card)' }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white"
              style={{ background: color }}>
              {getInitials(emp.nombre, emp.apellido)}
            </div>
            <div>
              <div className="text-sm font-semibold">{emp.nombre}</div>
              <div className="text-xs text-white/40">Le Coco · Salamanca</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-right">
              <div className="text-xs text-white/30">Total pts</div>
              <div className="text-sm font-bold gold-text">{emp.puntos_totales}</div>
            </div>
            <button onClick={logout} className="p-2 rounded-lg hover:bg-white/5 text-white/30">
              <LogOut size={16} />
            </button>
          </div>
        </header>

        {/* Desktop page header */}
        <div className="hidden lg:block px-8 pt-8 pb-4 border-b" style={{ borderColor: 'var(--dark-border)' }}>
          <h1 className="text-2xl font-semibold">{NAV.find(n => n.key === tab)?.label}</h1>
          <p className="text-sm text-white/40 mt-0.5">
            {tab === 'inicio' ? 'Tu resumen de hoy' :
             tab === 'ranking' ? 'Clasificación en tiempo real' :
             tab === 'incentivos' ? 'Retos y recompensas activos' :
             'Apuesta tus puntos al ganador del día'}
          </p>
        </div>

        {/* Puntos banner (desktop) */}
        <div className="hidden lg:flex items-center gap-6 px-8 py-4 border-b" style={{ borderColor: 'var(--dark-border)', background: 'rgba(201,168,76,0.03)' }}>
          <PuntoBadge label="Puntos hoy"    value={miRanking?.puntos_hoy ?? 0} />
          <div className="w-px h-8" style={{ background: 'var(--dark-border)' }} />
          <PuntoBadge label="Esta semana"   value={puntosSemana} />
          <div className="w-px h-8" style={{ background: 'var(--dark-border)' }} />
          <PuntoBadge label="Total acumulado" value={emp.puntos_totales} highlight />
          {miRanking && (
            <>
              <div className="w-px h-8 ml-auto" style={{ background: 'var(--dark-border)' }} />
              <div className="text-right">
                <div className="text-xs text-white/30">Mi posición hoy</div>
                <div className="text-lg font-bold gold-text">#{miRanking.posicion}</div>
              </div>
            </>
          )}
        </div>

        {/* Content */}
        <main className="flex-1 px-4 lg:px-8 py-5 pb-24 lg:pb-8 overflow-y-auto">

          {/* Mobile puntos strip */}
          <div className="lg:hidden card mb-5">
            <div className="grid grid-cols-3 divide-x" style={{ borderColor: 'var(--dark-border)' }}>
              <PuntosColMobile label="Hoy"     valor={miRanking?.puntos_hoy ?? 0} />
              <PuntosColMobile label="Semana"  valor={puntosSemana} />
              <PuntosColMobile label="Total"   valor={emp.puntos_totales} highlight />
            </div>
          </div>

          {tab === 'inicio'     && <TabInicio emp={emp} ranking={ranking} yaPujó={yaPujó} activeBetEmpId={activeBetEmpId} activeBetPts={activeBetPts} onGoToPuja={() => setTab('puja')} />}
          {tab === 'ranking'    && <TabRanking ranking={ranking} miId={emp.id} />}
          {tab === 'incentivos' && <TabIncentivos emp={emp} />}
          {tab === 'puja'       && (
            <TabPuja
              emp={emp}
              ranking={ranking}
              yaPujó={yaPujó}
              activeBetEmpId={activeBetEmpId}
              activeBetPts={activeBetPts}
              onEnviar={enviarPuja}
            />
          )}
        </main>
      </div>

      <ChatAgent />

      {/* ── BOTTOM NAV (mobile) ─────────────────────────────────── */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 flex border-t z-20"
        style={{ background: 'rgba(18,18,26,0.97)', borderColor: 'var(--dark-border)', backdropFilter: 'blur(12px)' }}>
        {NAV.map(n => (
          <button key={n.key} onClick={() => setTab(n.key)}
            className="flex-1 flex flex-col items-center gap-1 py-3 transition-all relative"
            style={{ color: tab === n.key ? color : 'rgba(255,255,255,0.35)' }}>
            {n.icon}
            <span className="text-xs">{n.label}</span>
            {n.key === 'puja' && !yaPujó && (
              <span className="absolute top-2 right-1/4 w-2 h-2 rounded-full bg-amber-400" />
            )}
          </button>
        ))}
      </nav>
    </div>
  )
}

function PuntoBadge({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div>
      <div className="text-xs text-white/30">{label}</div>
      <div className={`text-xl font-bold mt-0.5 ${highlight ? 'gold-text' : 'text-white'}`}>{value}</div>
    </div>
  )
}

function PuntosColMobile({ label, valor, highlight }: { label: string; valor: number; highlight?: boolean }) {
  return (
    <div className="px-3 py-3 text-center">
      <div className={`text-xl font-bold ${highlight ? 'gold-text' : ''}`}>{valor}</div>
      <div className="text-xs text-white/30 mt-0.5">{label}</div>
    </div>
  )
}

// ─── TAB INICIO ──────────────────────────────────────────────────────────────

function TabInicio({ emp, ranking, yaPujó, activeBetEmpId, activeBetPts, onGoToPuja }: {
  emp: typeof TODOS_EMPLEADOS[number]
  ranking: RankingEntry[]
  yaPujó: boolean
  activeBetEmpId: string | null
  activeBetPts: number
  onGoToPuja: () => void
}) {
  const mi     = ranking.find(r => r.id === emp.id)
  const lider  = ranking[0]
  const diff   = lider && mi ? lider.puntos_hoy - mi.puntos_hoy : 0
  const esLider = mi && lider && mi.id === lider.id

  const betFav = TODOS_EMPLEADOS.find(e => e.id === activeBetEmpId)

  return (
    <div className="space-y-4 w-full">
      {/* Estado vs líder */}
      {mi && (
        <div className="card" style={{
          borderColor: esLider ? 'rgba(86,201,160,0.3)' : 'rgba(232,168,56,0.25)',
          background: esLider ? 'rgba(86,201,160,0.04)' : 'rgba(232,168,56,0.04)',
        }}>
          <div className="flex items-center justify-between">
            <div>
              <div className={`font-semibold text-base ${esLider ? 'text-emerald-400' : 'text-amber-400'}`}>
                {esLider ? 'Eres el líder del día' : `A ${diff} puntos del liderato`}
              </div>
              <div className="text-sm text-white/40 mt-1">
                {esLider
                  ? 'Mantén el ritmo — tus compañeros te siguen de cerca'
                  : `${lider?.nombre} lidera con ${lider?.puntos_hoy} pts`}
              </div>
            </div>
            {esLider
              ? <Trophy size={28} className="text-amber-400 flex-shrink-0" />
              : <TrendingUp size={28} className="text-amber-400 flex-shrink-0" />}
          </div>
        </div>
      )}

      {/* Mis ventas hoy */}
      {mi && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card">
            <div className="text-xs text-white/40 mb-2">Ventas hoy</div>
            <div className="text-2xl font-bold gold-text">{formatEur(mi.ventas_hoy)}</div>
            <div className="text-xs text-white/30 mt-1">{mi.num_ventas} transacciones</div>
          </div>
          <div className="card">
            <div className="text-xs text-white/40 mb-2">Puntos hoy</div>
            <div className="text-2xl font-bold">{mi.puntos_hoy}</div>
            <div className="text-xs text-white/30 mt-1">Posición #{mi.posicion}</div>
          </div>
        </div>
      )}

      {/* Mini ranking */}
      <div className="card">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Users size={15} className="text-white/40" />
            <span className="text-sm font-medium text-white/60">Top 3 ahora</span>
          </div>
          <button onClick={() => {}} className="text-xs text-white/30 flex items-center gap-1">
            ver todo <ChevronRight size={12} />
          </button>
        </div>
        <div className="space-y-2">
          {ranking.slice(0, 3).map(r => {
            const c = AVATAR_COLORS[r.id] || '#888'
            const medals = [
              { bg: 'linear-gradient(135deg,#FFD700,#FFA500)' },
              { bg: 'linear-gradient(135deg,#C0C0C0,#909090)' },
              { bg: 'linear-gradient(135deg,#CD7F32,#9A5A20)' },
            ]
            const isMe = r.id === emp.id
            return (
              <div key={r.id} className={`flex items-center gap-3 px-3 py-2 rounded-xl ${isMe ? 'ring-1' : ''}`}
                style={{ background: isMe ? `${c}12` : 'var(--dark-surface)', outline: isMe ? `1px solid ${c}60` : 'none' }}>
                <div className="w-6 h-6 rounded-full flex-shrink-0" style={{ background: medals[r.posicion - 1]?.bg ?? 'rgba(255,255,255,0.1)' }} />
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0" style={{ background: c }}>
                  {getInitials(r.nombre, r.apellido)}
                </div>
                <span className="flex-1 text-sm">{r.nombre} {isMe && <span className="text-white/30 text-xs">(tú)</span>}</span>
                <span className="text-sm font-semibold" style={{ color: r.posicion === 1 ? '#C9A84C' : undefined }}>{r.puntos_hoy} pts</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Puja activa o CTA */}
      {yaPujó && betFav ? (
        <div className="card" style={{ borderColor: 'rgba(107,142,232,0.3)', background: 'rgba(107,142,232,0.04)' }}>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl" style={{ background: 'rgba(107,142,232,0.15)' }}>
              <Zap size={18} className="text-indigo-400" />
            </div>
            <div className="flex-1">
              <div className="text-sm font-medium text-indigo-300">Puja activa hoy</div>
              <div className="text-xs text-white/40 mt-0.5">
                {activeBetPts} pts apostados a <span className="text-white/70">{betFav.nombre} {betFav.apellido}</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-white/30">Si ganas</div>
              <div className="text-sm font-bold text-indigo-400">+{activeBetPts * 2} pts</div>
            </div>
          </div>
        </div>
      ) : (
        <button onClick={onGoToPuja}
          className="w-full card flex items-center gap-3 text-left transition-all hover:border-amber-500/30 active:scale-[0.99]"
          style={{ borderColor: 'rgba(201,168,76,0.2)', background: 'rgba(201,168,76,0.03)' }}>
          <div className="p-3 rounded-xl" style={{ background: 'rgba(201,168,76,0.12)' }}>
            <Zap size={20} className="text-amber-400" />
          </div>
          <div className="flex-1">
            <div className="text-sm font-semibold gold-text">Realiza tu puja del día</div>
            <div className="text-xs text-white/40 mt-0.5">Apuesta puntos al ganador y multiplícalos</div>
          </div>
          <ChevronRight size={16} className="text-white/20" />
        </button>
      )}
    </div>
  )
}

// ─── TAB RANKING ─────────────────────────────────────────────────────────────

function TabRanking({ ranking, miId }: { ranking: RankingEntry[]; miId: string }) {
  return (
    <div className="w-full space-y-2">
      <div className="text-xs text-white/30 mb-3 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-emerald-400" />
        Actualización automática cada 30 segundos
      </div>
      {ranking.map(r => {
        const isMe = r.id === miId
        const color = AVATAR_COLORS[r.id] || '#888'
        const medals = [
          { bg: 'linear-gradient(135deg,#FFD700,#FFA500)', text: '#7A4F00' },
          { bg: 'linear-gradient(135deg,#C0C0C0,#909090)', text: '#333' },
          { bg: 'linear-gradient(135deg,#CD7F32,#9A5A20)', text: '#fff' },
        ]
        const medal = medals[r.posicion - 1]

        return (
          <div key={r.id}
            className={`flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all ${isMe ? 'ring-1' : ''}`}
            style={{
              background: isMe ? `${color}12` : 'var(--dark-card)',
              border: `1px solid ${isMe ? color + '40' : 'var(--dark-border)'}`,
            }}>
            {/* Medal / number */}
            <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0"
              style={medal ? { background: medal.bg, color: medal.text } : { background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.4)' }}>
              {r.posicion}
            </div>

            {/* Avatar */}
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
              style={{ background: color }}>
              {getInitials(r.nombre, r.apellido)}
            </div>

            {/* Name */}
            <div className="flex-1 min-w-0">
              <div className="font-semibold truncate">
                {r.nombre} {r.apellido}
                {isMe && <span className="ml-2 text-xs text-white/30 font-normal">(tú)</span>}
              </div>
              <div className="text-xs text-white/30 mt-0.5">{r.num_ventas} ventas · {formatEur(r.ventas_hoy)}</div>
            </div>

            {/* Points */}
            <div className="text-right flex-shrink-0">
              <div className="font-bold text-lg" style={{ color: r.posicion === 1 ? '#C9A84C' : isMe ? color : undefined }}>
                {r.puntos_hoy}
              </div>
              <div className="text-xs text-white/30">puntos</div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ─── TAB INCENTIVOS ──────────────────────────────────────────────────────────

function TabIncentivos({ emp }: { emp: typeof TODOS_EMPLEADOS[0] }) {
  return (
    <div className="w-full space-y-4">
      {INCENTIVOS.map(inc => {
        const progreso = Math.min((emp.puntos_totales / inc.objetivo_puntos) * 100, 100)
        const completado = emp.puntos_totales >= inc.objetivo_puntos
        const restante = Math.max(inc.objetivo_puntos - emp.puntos_totales, 0)

        return (
          <div key={inc.id} className="card" style={{ borderColor: completado ? 'rgba(86,201,160,0.35)' : 'var(--dark-border)' }}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold">{inc.titulo}</h3>
                  {completado && (
                    <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">
                      <Check size={11} /> Completado
                    </span>
                  )}
                </div>
                <p className="text-sm text-white/50 leading-relaxed">{inc.descripcion}</p>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full ml-3 flex-shrink-0 ${inc.tipo === 'individual' ? 'bg-blue-500/15 text-blue-400' : 'bg-emerald-500/15 text-emerald-400'}`}>
                {inc.tipo}
              </span>
            </div>

            <div className="space-y-1.5 mb-4">
              <div className="flex justify-between text-xs text-white/40">
                <span>{emp.puntos_totales} pts actuales</span>
                <span>Objetivo: {inc.objetivo_puntos} pts</span>
              </div>
              <div className="h-2.5 rounded-full bg-white/5 overflow-hidden">
                <div className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${progreso}%`, background: completado ? '#56C9A0' : 'linear-gradient(90deg,#C9A84C,#E8C97A)' }} />
              </div>
              {!completado && (
                <div className="text-xs text-white/30">Te faltan <span className="text-amber-400 font-medium">{restante} pts</span> para conseguirlo</div>
              )}
            </div>

            <div className="flex items-center gap-2 pt-3 border-t" style={{ borderColor: 'var(--dark-border)' }}>
              <Gift size={14} className="text-amber-400 flex-shrink-0" />
              <span className="text-sm font-medium gold-text">{inc.recompensa}</span>
              {inc.recompensa_puntos > 0 && (
                <span className="ml-auto text-xs text-white/40">+{inc.recompensa_puntos} pts extra</span>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ─── TAB PUJA ────────────────────────────────────────────────────────────────

function TabPuja({ emp, ranking, yaPujó, activeBetEmpId, activeBetPts, onEnviar }: {
  emp: typeof TODOS_EMPLEADOS[0]
  ranking: RankingEntry[]
  yaPujó: boolean
  activeBetEmpId: string | null
  activeBetPts: number
  onEnviar: (favoritoId: string, puntos: number) => void
}) {
  const [paso, setPaso]             = useState<1 | 2 | 3>(1)
  const [favoritoId, setFavoritoId] = useState<string | null>(null)
  const [puntos, setPuntos]         = useState(25)
  const maxPuntos                   = Math.min(emp.puntos_totales, 200)
  const betFav                      = TODOS_EMPLEADOS.find(e => e.id === activeBetEmpId)
  const lider                       = ranking[0]
  const favorito                    = ranking.find(r => r.id === favoritoId)

  // Pantalla de puja ya enviada
  if (yaPujó && betFav) {
    const rFav = ranking.find(r => r.id === betFav.id)
    const c    = AVATAR_COLORS[betFav.id] || '#888'
    return (
      <div className="w-full space-y-4">
        <div className="card text-center py-8" style={{ borderColor: 'rgba(201,168,76,0.3)', background: 'rgba(201,168,76,0.04)' }}>
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
            style={{ background: 'rgba(201,168,76,0.12)' }}>
            <Zap size={28} className="text-amber-400" />
          </div>
          <div className="text-xs text-white/40 uppercase tracking-wider mb-2">Puja activa hoy</div>
          <div className="text-2xl font-bold mb-1">
            <span className="gold-text">{activeBetPts} puntos</span> apostados
          </div>
          <div className="text-white/50 text-sm">a que <span className="text-white font-semibold">{betFav.nombre} {betFav.apellido}</span> ganará el ranking</div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="card text-center py-4">
            <div className="text-xs text-white/30 mb-1">Si aciertas</div>
            <div className="text-2xl font-bold text-emerald-400">+{activeBetPts * 2}</div>
            <div className="text-xs text-white/30 mt-0.5">puntos ganados</div>
          </div>
          <div className="card text-center py-4">
            <div className="text-xs text-white/30 mb-1">Si fallas</div>
            <div className="text-2xl font-bold text-rose-400">−{activeBetPts}</div>
            <div className="text-xs text-white/30 mt-0.5">puntos perdidos</div>
          </div>
        </div>

        {rFav && (
          <div className="card">
            <div className="text-xs text-white/40 uppercase tracking-wider mb-3">Tu favorito ahora mismo</div>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full flex items-center justify-center font-bold text-white flex-shrink-0" style={{ background: c }}>
                {getInitials(betFav.nombre, betFav.apellido)}
              </div>
              <div className="flex-1">
                <div className="font-semibold">{betFav.nombre} {betFav.apellido}</div>
                <div className="text-xs text-white/40 mt-0.5">Posición #{rFav.posicion} · {rFav.num_ventas} ventas hoy</div>
              </div>
              <div className={`text-xs px-2.5 py-1 rounded-full font-medium ${rFav.posicion === 1 ? 'text-amber-400 bg-amber-500/15' : 'text-white/40 bg-white/5'}`}>
                {rFav.posicion === 1 ? 'Líder' : `#${rFav.posicion}`}
              </div>
            </div>
          </div>
        )}

        <div className="text-xs text-white/25 text-center">Resultados al cierre del servicio</div>
      </div>
    )
  }

  // ── PASO 1: Elegir favorito ──────────────────────────────────
  if (paso === 1) return (
    <div className="w-full space-y-5">
      <div className="card" style={{ borderColor: 'rgba(201,168,76,0.2)', background: 'rgba(201,168,76,0.03)' }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
            style={{ background: 'rgba(201,168,76,0.2)', color: '#C9A84C' }}>1</div>
          <div>
            <div className="font-semibold">¿A quién apuestas que ganará hoy?</div>
            <div className="text-xs text-white/40 mt-0.5">Selecciona un compañero del ranking</div>
          </div>
        </div>
        {lider && (
          <div className="mt-3 pt-3 border-t flex items-center gap-2 text-sm" style={{ borderColor: 'var(--dark-border)' }}>
            <Trophy size={13} className="text-amber-400" />
            <span className="text-white/40">Líder actual:</span>
            <span className="font-medium">{lider.nombre}</span>
            <span className="text-white/30 ml-auto text-xs">{lider.num_ventas} ventas · {lider.puntos_hoy} pts</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
        {ranking.filter(r => r.id !== emp.id).map(r => {
          const c        = AVATAR_COLORS[r.id] || '#888'
          const selected = favoritoId === r.id
          return (
            <button key={r.id} onClick={() => setFavoritoId(r.id)}
              className="flex items-center gap-3 p-4 rounded-2xl transition-all text-left active:scale-[0.98]"
              style={{
                background: selected ? `${c}18` : 'var(--dark-card)',
                border: `1px solid ${selected ? c + '60' : 'var(--dark-border)'}`,
              }}>
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                style={{ background: r.posicion <= 3 ? 'rgba(201,168,76,0.18)' : 'rgba(255,255,255,0.07)', color: r.posicion <= 3 ? '#C9A84C' : 'rgba(255,255,255,0.4)' }}>
                #{r.posicion}
              </div>
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0" style={{ background: c }}>
                {getInitials(r.nombre, r.apellido)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm">{r.nombre} {r.apellido}</div>
                <div className="text-xs text-white/30">{r.num_ventas} ventas hoy</div>
              </div>
              {selected && <Star size={15} className="text-amber-400 flex-shrink-0" />}
            </button>
          )
        })}
      </div>

      <button onClick={() => { if (favoritoId) setPaso(2) }}
        disabled={!favoritoId}
        className="w-full py-4 rounded-2xl font-semibold text-base transition-all disabled:opacity-30"
        style={{ background: favoritoId ? 'linear-gradient(135deg,#C9A84C,#E8C97A)' : 'rgba(255,255,255,0.08)', color: favoritoId ? '#0A0A0F' : '#fff' }}>
        {favoritoId ? `Continuar con ${favorito?.nombre}` : 'Selecciona a alguien'}
      </button>
    </div>
  )

  // ── PASO 2: Elegir cantidad ──────────────────────────────────
  if (paso === 2) return (
    <div className="w-full space-y-5">
      {/* Header con favorito seleccionado */}
      <div className="card" style={{ borderColor: 'rgba(201,168,76,0.2)', background: 'rgba(201,168,76,0.03)' }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
            style={{ background: 'rgba(201,168,76,0.2)', color: '#C9A84C' }}>2</div>
          <div className="flex-1">
            <div className="font-semibold">¿Cuántos puntos apuestas?</div>
            <div className="text-xs text-white/40 mt-0.5">Apostando a <span className="text-white/70">{favorito?.nombre} {favorito?.apellido}</span></div>
          </div>
          <button onClick={() => setPaso(1)} className="text-xs text-white/30 hover:text-white/60 transition-colors">Cambiar</button>
        </div>
      </div>

      {/* Número grande */}
      <div className="card text-center py-8">
        <div className="text-xs text-white/30 mb-2">Puntos a apostar</div>
        <div className="text-6xl font-bold gold-text mb-2">{puntos}</div>
        <div className="text-xs text-white/30">de {emp.puntos_totales} disponibles</div>
      </div>

      {/* Slider */}
      <div className="card space-y-4">
        <input type="range" min={5} max={maxPuntos} step={5} value={puntos}
          onChange={e => setPuntos(Number(e.target.value))}
          className="w-full cursor-pointer"
          style={{ accentColor: '#C9A84C' }} />
        <div className="flex justify-between text-xs text-white/30">
          <span>5 pts mínimo</span>
          <span>{maxPuntos} pts máximo</span>
        </div>

        {/* Presets */}
        <div className="grid grid-cols-4 gap-2">
          {[10, 25, 50, 100].filter(v => v <= maxPuntos).map(v => (
            <button key={v} onClick={() => setPuntos(v)}
              className="py-2.5 rounded-xl text-sm font-semibold transition-all"
              style={{
                background: puntos === v ? 'rgba(201,168,76,0.2)' : 'rgba(255,255,255,0.05)',
                color: puntos === v ? '#C9A84C' : 'rgba(255,255,255,0.5)',
                border: `1px solid ${puntos === v ? 'rgba(201,168,76,0.4)' : 'transparent'}`,
              }}>{v}</button>
          ))}
        </div>

        {/* Resultado potencial */}
        <div className="grid grid-cols-2 gap-3 pt-2 border-t" style={{ borderColor: 'var(--dark-border)' }}>
          <div className="text-center p-3 rounded-xl" style={{ background: 'rgba(232,107,138,0.08)' }}>
            <div className="text-xs text-white/30 mb-1">Si pierdes</div>
            <div className="text-xl font-bold text-rose-400">−{puntos}</div>
          </div>
          <div className="text-center p-3 rounded-xl" style={{ background: 'rgba(86,201,160,0.08)' }}>
            <div className="text-xs text-white/30 mb-1">Si ganas</div>
            <div className="text-xl font-bold text-emerald-400">+{puntos * 2}</div>
          </div>
        </div>
      </div>

      <button onClick={() => setPaso(3)}
        className="w-full py-4 rounded-2xl font-semibold text-base transition-all hover:opacity-90 active:scale-[0.98]"
        style={{ background: 'linear-gradient(135deg,#C9A84C,#E8C97A)', color: '#0A0A0F' }}>
        Revisar puja — {puntos} puntos a {favorito?.nombre}
      </button>
    </div>
  )

  // ── PASO 3: Confirmar ────────────────────────────────────────
  const c = AVATAR_COLORS[favoritoId!] || '#888'
  return (
    <div className="w-full space-y-4">
      <div className="card" style={{ borderColor: 'rgba(201,168,76,0.2)', background: 'rgba(201,168,76,0.03)' }}>
        <div className="flex items-center gap-3 mb-0">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
            style={{ background: 'rgba(201,168,76,0.2)', color: '#C9A84C' }}>3</div>
          <div className="font-semibold">Confirma tu puja</div>
        </div>
      </div>

      {/* Resumen visual */}
      <div className="card py-6 text-center space-y-4">
        <div className="w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold text-white mx-auto"
          style={{ background: c }}>
          {getInitials(favorito?.nombre ?? '', favorito?.apellido ?? '')}
        </div>
        <div>
          <div className="text-lg font-bold">{favorito?.nombre} {favorito?.apellido}</div>
          <div className="text-white/40 text-sm mt-1">Posición actual #{favorito?.posicion} del ranking</div>
        </div>
        <div className="flex items-center justify-center gap-2 text-white/40 text-sm">
          <div className="h-px flex-1" style={{ background: 'var(--dark-border)' }} />
          <span>vas a apostar</span>
          <div className="h-px flex-1" style={{ background: 'var(--dark-border)' }} />
        </div>
        <div className="text-5xl font-bold gold-text">{puntos} pts</div>
        <div className="grid grid-cols-2 gap-3 mt-2">
          <div className="p-3 rounded-xl text-center" style={{ background: 'rgba(232,107,138,0.08)' }}>
            <div className="text-xs text-white/30">Si fallas</div>
            <div className="text-lg font-bold text-rose-400 mt-0.5">−{puntos}</div>
          </div>
          <div className="p-3 rounded-xl text-center" style={{ background: 'rgba(86,201,160,0.08)' }}>
            <div className="text-xs text-white/30">Si aciertas</div>
            <div className="text-lg font-bold text-emerald-400 mt-0.5">+{puntos * 2}</div>
          </div>
        </div>
      </div>

      <button
        onClick={() => onEnviar(favoritoId!, puntos)}
        className="w-full py-4 rounded-2xl font-bold text-base transition-all hover:opacity-90 active:scale-[0.98]"
        style={{ background: 'linear-gradient(135deg,#C9A84C,#E8C97A)', color: '#0A0A0F' }}>
        Confirmar puja
      </button>
      <button onClick={() => setPaso(2)}
        className="w-full py-3 rounded-2xl text-sm text-white/40 hover:text-white/70 transition-colors">
        Volver y cambiar
      </button>
    </div>
  )
}
