'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { TODOS_EMPLEADOS, ADMINS_POR_RESTAURANTE, RESTAURANTES_GRUPO, AVATAR_COLORS, getInitials } from '@/lib/mock-data'
import { Empleado } from '@/lib/types'
import { Building2, ChevronLeft, ChevronRight, Users } from 'lucide-react'
import Logo from '@/components/Logo'

export default function LoginPage() {
  const router = useRouter()
  const [restauranteSeleccionado, setRestaurante] = useState<string | null>(null)

  const restaurante = RESTAURANTES_GRUPO.find(r => r.id === restauranteSeleccionado)

  function handleLogin(emp: Empleado) {
    localStorage.setItem('lecoco_user', JSON.stringify(emp))
    if (emp.rol === 'admin') {
      router.push(restauranteSeleccionado === 'r1' ? '/admin' : `/admin/${emp.restaurante_id}`)
    } else {
      router.push(`/empleado/${emp.id}`)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12"
      style={{ background: 'radial-gradient(ellipse at top, #1a1208 0%, #0A0A0F 60%)' }}>

      {/* Logo */}
      <div className="mb-10 text-center">
        <Logo style={{ color: '#C9A84C', width: 200 }} className="mb-2 mx-auto" />
        <div className="text-xs tracking-[0.2em] text-white/40 uppercase">Grupo de Restaurantes · Madrid</div>
      </div>

      <div className="w-full max-w-md space-y-4">

        {/* Super Admin Grupo */}
        <button onClick={() => router.push('/grupo')}
          className="w-full flex items-center gap-4 p-4 rounded-2xl transition-all hover:scale-[1.01] active:scale-[0.99]"
          style={{ background: 'linear-gradient(135deg,rgba(201,168,76,0.15),rgba(201,168,76,0.06))', border: '1px solid rgba(201,168,76,0.35)' }}>
          <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'rgba(201,168,76,0.2)' }}>
            <Building2 size={22} style={{ color: '#C9A84C' }} />
          </div>
          <div className="text-left flex-1">
            <div className="font-semibold gold-text">Super Admin · Grupo Le Coco</div>
            <div className="text-xs text-white/40 mt-0.5">Vista global · 7 restaurantes · Madrid</div>
          </div>
          <ChevronRight size={18} className="text-amber-400/50" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />
          <span className="text-xs text-white/25 uppercase tracking-widest">acceso por restaurante</span>
          <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />
        </div>

        {/* Paso 1: elegir restaurante */}
        {!restauranteSeleccionado && (
          <div className="card space-y-2">
            <p className="text-sm text-white/50 text-center mb-4">Selecciona el restaurante</p>
            {RESTAURANTES_GRUPO.map(r => (
              <button key={r.id} onClick={() => setRestaurante(r.id)}
                className="w-full flex items-center gap-3 p-3 rounded-xl transition-all hover:bg-white/5 border border-transparent hover:border-white/10">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0"
                  style={{ background: `${r.color}20`, color: r.color }}>
                  {r.nombre.slice(0, 2).toUpperCase()}
                </div>
                <div className="text-left flex-1">
                  <div className="font-medium text-white/90">{r.nombre}</div>
                  <div className="text-xs text-white/40">{r.zona} · {r.direccion} · {r.empleados} emp.</div>
                </div>
                <ChevronRight size={15} className="text-white/20" />
              </button>
            ))}
          </div>
        )}

        {/* Paso 2: elegir perfil */}
        {restauranteSeleccionado && restaurante && (
          <div className="card space-y-2">
            <div className="flex items-center gap-2 mb-4">
              <button onClick={() => setRestaurante(null)}
                className="flex items-center gap-1 text-xs text-white/40 hover:text-white/70 transition-colors">
                <ChevronLeft size={14} /> Volver
              </button>
              <div className="flex items-center gap-2 ml-2">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: restaurante.color }} />
                <span className="text-sm font-medium">{restaurante.nombre}</span>
                <span className="text-xs text-white/30">· {restaurante.zona}</span>
              </div>
            </div>

            {/* Admin */}
            {ADMINS_POR_RESTAURANTE[restauranteSeleccionado] && (
              <button onClick={() => handleLogin(ADMINS_POR_RESTAURANTE[restauranteSeleccionado])}
                className="w-full flex items-center gap-3 p-3 rounded-xl transition-all hover:bg-white/5 border border-transparent"
                style={{ borderColor: `${restaurante.color}30`, background: `${restaurante.color}06` }}>
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                  style={{ background: `${restaurante.color}60` }}>
                  {getInitials(ADMINS_POR_RESTAURANTE[restauranteSeleccionado].nombre, ADMINS_POR_RESTAURANTE[restauranteSeleccionado].apellido)}
                </div>
                <div className="text-left flex-1">
                  <div className="font-medium" style={{ color: restaurante.color }}>
                    {ADMINS_POR_RESTAURANTE[restauranteSeleccionado].nombre} {ADMINS_POR_RESTAURANTE[restauranteSeleccionado].apellido}
                  </div>
                  <div className="text-xs text-white/40">Administrador · {restaurante.nombre}</div>
                </div>
                <ChevronRight size={15} className="text-white/20" />
              </button>
            )}

            <div className="flex items-center gap-2 py-1">
              <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
              <div className="flex items-center gap-1 text-xs text-white/25"><Users size={11} /> Empleados</div>
              <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
            </div>

            {TODOS_EMPLEADOS.filter(e => e.restaurante_id === restauranteSeleccionado).map(emp => {
              const c = AVATAR_COLORS[emp.id] || '#888'
              return (
                <button key={emp.id} onClick={() => handleLogin(emp)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl transition-all hover:bg-white/5 border border-transparent hover:border-white/10">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                    style={{ background: c }}>
                    {getInitials(emp.nombre, emp.apellido)}
                  </div>
                  <div className="text-left flex-1">
                    <div className="font-medium text-white/90">{emp.nombre} {emp.apellido}</div>
                    <div className="text-xs text-white/40">{emp.puntos_totales} pts acumulados</div>
                  </div>
                  <ChevronRight size={15} className="text-white/20" />
                </button>
              )
            })}
          </div>
        )}

        <p className="text-center text-xs text-white/20">Demo comercial · Datos ficticios</p>
      </div>
    </div>
  )
}
