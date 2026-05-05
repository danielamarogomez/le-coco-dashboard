'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { RESTAURANTES_GRUPO, RestauranteGrupo } from '@/lib/mock-data'
import { formatEur } from '@/lib/utils'
import {
  LayoutDashboard, TrendingUp, TrendingDown, Target,
  LogOut, Send, X, Check, MapPin, Users, ChevronRight,
  Building2, Zap, AlertCircle,
} from 'lucide-react'
import ChatAgent from '@/components/ChatAgent'
import Logo from '@/components/Logo'

function formatM(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(0)}K` : String(n)
}

export default function GrupoPage() {
  const router = useRouter()
  const [selected, setSelected]     = useState<string | null>(null)
  const [showObjetivo, setShowObj]  = useState(false)

  const totalMes    = RESTAURANTES_GRUPO.reduce((a, r) => a + r.ventasMes, 0)
  const totalObj    = RESTAURANTES_GRUPO.reduce((a, r) => a + r.objetivoMensual, 0)
  const totalHoy    = RESTAURANTES_GRUPO.reduce((a, r) => a + r.ventasHoy, 0)
  const totalEmp    = RESTAURANTES_GRUPO.reduce((a, r) => a + r.empleados, 0)
  const pctGrupo    = Math.round((totalMes / totalObj) * 100)
  const mejorHoy    = [...RESTAURANTES_GRUPO].sort((a, b) => (b.ventasHoy / b.objetivoHoy) - (a.ventasHoy / a.objetivoHoy))[0]

  function logout() {
    localStorage.removeItem('lecoco_user')
    router.push('/')
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--dark-bg)' }}>

      {/* Header */}
      <header className="border-b px-6 py-3 flex items-center justify-between sticky top-0 z-10"
        style={{ background: 'rgba(10,10,15,0.96)', borderColor: 'var(--dark-border)', backdropFilter: 'blur(12px)' }}>
        <div className="flex items-center gap-4">
          <Logo style={{ color: '#C9A84C', width: 100 }} />
          <div className="w-px h-5" style={{ background: 'rgba(201,168,76,0.3)' }} />
          <div className="flex items-center gap-1.5 text-sm text-white/50">
            <Building2 size={14} />
            <span>Grupo · Super Admin</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setShowObj(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all hover:opacity-90"
            style={{ background: 'linear-gradient(135deg,#C9A84C,#E8C97A)', color: '#0A0A0F' }}>
            <Target size={14} /> Lanzar objetivo
          </button>
          <button onClick={logout} className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-white/40 hover:text-white/70 hover:bg-white/5 transition-all">
            <LogOut size={15} /> Salir
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">

        {/* KPIs del grupo */}
        <div>
          <div className="text-xs text-white/30 uppercase tracking-[0.2em] mb-4">Resumen del grupo · {new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard label="Facturación del mes" value={formatEur(totalMes)} sub={`${pctGrupo}% del objetivo`} pct={pctGrupo} color="#C9A84C" />
            <KpiCard label="Objetivo mensual grupo" value={formatEur(totalObj)} sub="suma de todos los restaurantes" />
            <KpiCard label="Facturación hoy" value={formatEur(totalHoy)} sub={`${RESTAURANTES_GRUPO.length} restaurantes activos`} color="#56C9A0" />
            <KpiCard label="Total equipo" value={String(totalEmp)} sub="empleados en activo" unit="personas" />
          </div>
        </div>

        {/* Mejor del día */}
        <div className="card flex items-center gap-4 py-4"
          style={{ borderColor: `${mejorHoy.color}30`, background: `${mejorHoy.color}08` }}>
          <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ background: `${mejorHoy.color}20` }}>
            <Zap size={18} style={{ color: mejorHoy.color }} />
          </div>
          <div>
            <div className="text-xs text-white/40 mb-0.5">Mejor rendimiento hoy</div>
            <div className="font-semibold">
              <span style={{ color: mejorHoy.color }}>{mejorHoy.nombre}</span>
              <span className="text-white/60 font-normal text-sm"> · {mejorHoy.zona} lleva el {Math.round((mejorHoy.ventasHoy / mejorHoy.objetivoHoy) * 100)}% del objetivo diario</span>
            </div>
          </div>
          <div className="ml-auto text-right flex-shrink-0">
            <div className="text-xl font-bold" style={{ color: mejorHoy.color }}>{formatEur(mejorHoy.ventasHoy)}</div>
            <div className="text-xs text-white/30">hoy</div>
          </div>
        </div>

        {/* Grid de restaurantes */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Restaurantes</h2>
            <span className="text-xs text-white/30">{RESTAURANTES_GRUPO.length} locales</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {RESTAURANTES_GRUPO.map(r => (
              <RestauranteCard
                key={r.id}
                r={r}
                selected={selected === r.id}
                onSelect={() => setSelected(selected === r.id ? null : r.id)}
                onAdmin={() => router.push('/admin')}
              />
            ))}
          </div>
        </div>

        {/* Tabla comparativa */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Comparativa mensual</h2>
          <div className="card overflow-hidden p-0">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--dark-border)' }}>
                  {['Restaurante', 'Zona', 'Facturado mes', 'Objetivo', '% Cumplimiento', 'Hoy', 'Tendencia'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs text-white/30 font-medium uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...RESTAURANTES_GRUPO].sort((a, b) => (b.ventasMes / b.objetivoMensual) - (a.ventasMes / a.objetivoMensual)).map((r, i) => {
                  const pct = Math.round((r.ventasMes / r.objetivoMensual) * 100)
                  return (
                    <tr key={r.id} style={{ borderBottom: i < RESTAURANTES_GRUPO.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}
                      className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: r.color }} />
                          <span className="font-medium">{r.nombre}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-white/40">{r.zona}</td>
                      <td className="px-4 py-3 font-medium">{formatEur(r.ventasMes)}</td>
                      <td className="px-4 py-3 text-white/40">{formatEur(r.objetivoMensual)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden" style={{ minWidth: 60 }}>
                            <div className="h-full rounded-full" style={{ width: `${Math.min(pct, 100)}%`, background: pct >= 90 ? '#56C9A0' : pct >= 70 ? '#C9A84C' : '#E86B6B' }} />
                          </div>
                          <span className={`text-xs font-semibold ${pct >= 90 ? 'text-emerald-400' : pct >= 70 ? 'text-amber-400' : 'text-rose-400'}`}>{pct}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-medium">{formatEur(r.ventasHoy)}</td>
                      <td className="px-4 py-3">
                        <div className={`flex items-center gap-1 text-xs font-medium ${r.tendencia >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {r.tendencia >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                          {r.tendencia >= 0 ? '+' : ''}{r.tendencia}%
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
              <tfoot style={{ borderTop: '1px solid rgba(201,168,76,0.15)', background: 'rgba(201,168,76,0.03)' }}>
                <tr>
                  <td className="px-4 py-3 text-xs font-semibold text-white/50" colSpan={2}>TOTAL GRUPO</td>
                  <td className="px-4 py-3 font-bold gold-text">{formatEur(totalMes)}</td>
                  <td className="px-4 py-3 text-white/40">{formatEur(totalObj)}</td>
                  <td className="px-4 py-3">
                    <span className="text-sm font-bold gold-text">{pctGrupo}%</span>
                  </td>
                  <td className="px-4 py-3 font-bold gold-text">{formatEur(totalHoy)}</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>

      {/* Modal objetivo */}
      {showObjetivo && <ModalObjetivoGrupo onClose={() => setShowObj(false)} />}

      <ChatAgent />
    </div>
  )
}

// ─── Tarjeta restaurante ──────────────────────────────────────────────────────

function RestauranteCard({ r, selected, onSelect, onAdmin }: {
  r: RestauranteGrupo
  selected: boolean
  onSelect: () => void
  onAdmin: () => void
}) {
  const pctMes = Math.round((r.ventasMes / r.objetivoMensual) * 100)
  const pctHoy = Math.round((r.ventasHoy / r.objetivoHoy) * 100)
  const ok     = pctMes >= 80

  return (
    <div className="card flex flex-col gap-4 cursor-pointer transition-all hover:border-white/15"
      style={{ borderColor: selected ? `${r.color}40` : 'var(--dark-border)', background: selected ? `${r.color}06` : undefined }}
      onClick={onSelect}>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0"
            style={{ background: `${r.color}20`, color: r.color }}>
            {r.nombre.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="font-semibold">{r.nombre}</div>
            <div className="flex items-center gap-1 text-xs text-white/30 mt-0.5">
              <MapPin size={10} /> {r.zona}
            </div>
          </div>
        </div>
        <div className={`text-xs px-2 py-1 rounded-full font-medium ${ok ? 'text-emerald-400 bg-emerald-500/10' : 'text-amber-400 bg-amber-500/10'}`}>
          {pctMes}% mes
        </div>
      </div>

      {/* Métricas */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <div className="text-xs text-white/30 mb-0.5">Facturado mes</div>
          <div className="text-lg font-bold" style={{ color: r.color }}>{formatEur(r.ventasMes)}</div>
          <div className="text-xs text-white/25">de {formatEur(r.objetivoMensual)}</div>
        </div>
        <div>
          <div className="text-xs text-white/30 mb-0.5">Hoy</div>
          <div className="text-lg font-bold">{formatEur(r.ventasHoy)}</div>
          <div className={`text-xs font-medium ${pctHoy >= 100 ? 'text-emerald-400' : 'text-white/25'}`}>{pctHoy}% del objetivo</div>
        </div>
      </div>

      {/* Barra mensual */}
      <div>
        <div className="h-2 rounded-full bg-white/5 overflow-hidden">
          <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(pctMes, 100)}%`, background: r.color }} />
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-1.5 text-xs text-white/30">
          <Users size={11} /> {r.empleados} empleados
        </div>
        <div className={`flex items-center gap-1 text-xs font-medium ${r.tendencia >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
          {r.tendencia >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
          {r.tendencia >= 0 ? '+' : ''}{r.tendencia}% vs sem. ant.
        </div>
      </div>

      {/* Acción expandida */}
      {selected && (
        <div className="border-t pt-3 flex gap-2" style={{ borderColor: 'var(--dark-border)' }}
          onClick={e => e.stopPropagation()}>
          <button onClick={onAdmin}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-medium transition-all hover:opacity-90"
            style={{ background: `${r.color}20`, color: r.color }}>
            <LayoutDashboard size={13} /> Ver panel completo
          </button>
          <button
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all hover:bg-white/10 text-white/50">
            <Target size={13} /> Objetivo
          </button>
        </div>
      )}
    </div>
  )
}

// ─── KPI card ─────────────────────────────────────────────────────────────────

function KpiCard({ label, value, sub, pct, color, unit }: {
  label: string; value: string; sub: string; pct?: number; color?: string; unit?: string
}) {
  return (
    <div className="card flex flex-col gap-2">
      <div className="text-xs text-white/30">{label}</div>
      <div className="text-2xl font-bold" style={{ color: color ?? 'white' }}>{value}</div>
      {pct !== undefined && (
        <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
          <div className="h-full rounded-full" style={{ width: `${Math.min(pct, 100)}%`, background: color ?? '#fff' }} />
        </div>
      )}
      <div className="text-xs text-white/30">{sub}</div>
    </div>
  )
}

// ─── Modal objetivo grupo ──────────────────────────────────────────────────────

function ModalObjetivoGrupo({ onClose }: { onClose: () => void }) {
  const [destinatarios, setDestinatarios] = useState<string[]>([])
  const [tipo, setTipo]   = useState<'ventas' | 'platos' | 'ticket'>('ventas')
  const [valor, setValor] = useState('')
  const [plazo, setPlazo] = useState<'hoy' | 'semana' | 'mes'>('semana')
  const [enviado, setEnviado] = useState(false)

  function toggle(id: string) {
    setDestinatarios(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id])
  }

  function todos() {
    setDestinatarios(destinatarios.length === RESTAURANTES_GRUPO.length ? [] : RESTAURANTES_GRUPO.map(r => r.id))
  }

  if (enviado) return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)' }}>
      <div className="card text-center py-10 px-8 max-w-sm w-full space-y-4">
        <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto" style={{ background: 'rgba(86,201,160,0.15)' }}>
          <Check size={28} className="text-emerald-400" />
        </div>
        <div className="text-xl font-semibold">Objetivo lanzado</div>
        <div className="text-sm text-white/50">Enviado a {destinatarios.length} restaurante{destinatarios.length !== 1 ? 's' : ''}. Los admin de cada local lo verán en su panel.</div>
        <button onClick={onClose} className="w-full py-3 rounded-xl text-sm font-medium bg-white/8 hover:bg-white/12 transition-colors text-white/70">Cerrar</button>
      </div>
    </div>
  )

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)' }}>
      <div className="card w-full max-w-lg max-h-[90vh] overflow-y-auto space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Lanzar objetivo al grupo</h2>
            <p className="text-sm text-white/40 mt-0.5">Selecciona restaurantes y define el objetivo</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/8 text-white/40 transition-colors"><X size={18} /></button>
        </div>

        {/* Tipo */}
        <div>
          <div className="text-xs text-white/40 mb-2 uppercase tracking-wider">Tipo de objetivo</div>
          <div className="grid grid-cols-3 gap-2">
            {([['ventas', 'Facturación'], ['platos', 'Platos vendidos'], ['ticket', 'Ticket medio']] as const).map(([k, label]) => (
              <button key={k} onClick={() => setTipo(k)}
                className="py-2.5 rounded-xl text-sm font-medium transition-all"
                style={{ background: tipo === k ? 'rgba(201,168,76,0.18)' : 'rgba(255,255,255,0.05)', color: tipo === k ? '#C9A84C' : 'rgba(255,255,255,0.5)', border: `1px solid ${tipo === k ? 'rgba(201,168,76,0.4)' : 'transparent'}` }}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Valor + plazo */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="text-xs text-white/40 mb-2 uppercase tracking-wider">
              {tipo === 'ventas' ? 'Importe (€)' : tipo === 'platos' ? 'Unidades' : 'Ticket mínimo (€)'}
            </div>
            <input value={valor} onChange={e => setValor(e.target.value)} placeholder={tipo === 'ventas' ? '5.000' : tipo === 'platos' ? '80' : '32'}
              className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }} />
          </div>
          <div>
            <div className="text-xs text-white/40 mb-2 uppercase tracking-wider">Plazo</div>
            <div className="grid grid-cols-3 gap-1.5">
              {(['hoy', 'semana', 'mes'] as const).map(p => (
                <button key={p} onClick={() => setPlazo(p)}
                  className="py-2.5 rounded-xl text-xs font-medium transition-all capitalize"
                  style={{ background: plazo === p ? 'rgba(201,168,76,0.18)' : 'rgba(255,255,255,0.05)', color: plazo === p ? '#C9A84C' : 'rgba(255,255,255,0.5)', border: `1px solid ${plazo === p ? 'rgba(201,168,76,0.4)' : 'transparent'}` }}>
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Restaurantes */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs text-white/40 uppercase tracking-wider">Destinatarios</div>
            <button onClick={todos} className="text-xs text-amber-400 hover:text-amber-300 transition-colors">
              {destinatarios.length === RESTAURANTES_GRUPO.length ? 'Desmarcar todos' : 'Seleccionar todos'}
            </button>
          </div>
          <div className="space-y-2">
            {RESTAURANTES_GRUPO.map(r => {
              const sel = destinatarios.includes(r.id)
              return (
                <button key={r.id} onClick={() => toggle(r.id)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left"
                  style={{ background: sel ? `${r.color}12` : 'rgba(255,255,255,0.03)', border: `1px solid ${sel ? r.color + '40' : 'rgba(255,255,255,0.07)'}` }}>
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: r.color }} />
                  <div className="flex-1">
                    <div className="text-sm font-medium">{r.nombre}</div>
                    <div className="text-xs text-white/30">{r.zona} · {r.empleados} emp.</div>
                  </div>
                  <div className={`w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0 transition-all ${sel ? 'border-0' : ''}`}
                    style={{ background: sel ? r.color : 'transparent', borderColor: sel ? 'transparent' : 'rgba(255,255,255,0.2)' }}>
                    {sel && <Check size={11} className="text-white" />}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Alerta si vacío */}
        {destinatarios.length === 0 && (
          <div className="flex items-center gap-2 text-xs text-amber-400/80 px-1">
            <AlertCircle size={13} /> Selecciona al menos un restaurante
          </div>
        )}

        <button
          disabled={destinatarios.length === 0 || !valor.trim()}
          onClick={() => setEnviado(true)}
          className="w-full py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-30 hover:opacity-90"
          style={{ background: 'linear-gradient(135deg,#C9A84C,#E8C97A)', color: '#0A0A0F' }}>
          <Send size={15} /> Enviar a {destinatarios.length} restaurante{destinatarios.length !== 1 ? 's' : ''}
        </button>
      </div>
    </div>
  )
}
