'use client'

import { useState, useRef, useEffect } from 'react'
import { MessageCircle, X, Send, Bot, ChevronDown } from 'lucide-react'

interface Message {
  role: 'user' | 'agent'
  text: string
  ts: string
}

const SUGERENCIAS = [
  '¿Cómo vamos hoy de ventas?',
  '¿Quién lidera el ranking?',
  '¿Cuánto falta para el objetivo mensual?',
  '¿Qué platos van mejor hoy?',
  '¿Cuándo recibiré el informe de hoy?',
]

function getAgentReply(msg: string): string {
  const m = msg.toLowerCase()

  if (m.includes('venta') || m.includes('factura') || m.includes('ingres')) {
    return 'Hoy llevamos **4.280 €** facturados, un 12% por encima del objetivo diario. El turno de comida ha aportado el 68% del total. Si el ritmo se mantiene, cerraremos el día cerca de los 6.400 €.'
  }
  if (m.includes('ranking') || m.includes('lider') || m.includes('líder') || m.includes('mejor emplead')) {
    return 'Ahora mismo **Isabel Sánchez** lidera el ranking con 187 puntos hoy, seguida de cerca por **Lucía García** (174 pts). La diferencia es de solo 13 puntos: puede cambiar en cualquier momento.'
  }
  if (m.includes('objetivo') && (m.includes('mensual') || m.includes('mes'))) {
    return 'Llevamos **38.240 €** acumulados en el mes, que supone el 53% del objetivo de 72.000 €. Vamos ligeramente por delante del ritmo esperado para este punto del mes. A este paso, el objetivo se alcanzaría hacia el día 27.'
  }
  if (m.includes('plato') || m.includes('product') || m.includes('comida') || m.includes('vendido')) {
    return 'Los platos que mejor van hoy son el **Ceviche de corvina** (14 unidades, objetivo superado ✓) y el **Arroz meloso de bogavante** (11 uds). El que más lejos está del objetivo es el **Tartar de atún**, con solo 4 vendidos sobre 12.'
  }
  if (m.includes('informe') || m.includes('report') || m.includes('whatsapp') || m.includes('whatsap') || m.includes('resumen')) {
    return 'El informe diario se envía automáticamente por **WhatsApp** al cierre del servicio (normalmente sobre las 23:30 h). Incluye ventas totales, ranking final del equipo, objetivos alcanzados y comparativa con el día anterior.'
  }
  if (m.includes('puja') || m.includes('apuesta') || m.includes('punt')) {
    return 'Hoy hay **6 pujas activas** entre el equipo. La más arriesgada es la de Pablo González, que ha apostado 100 puntos a que Lucía García ganará el ranking. Si acierta, gana 200 puntos extra.'
  }
  if (m.includes('incentivo') || m.includes('recompens') || m.includes('premio')) {
    return 'Hay 2 incentivos activos este mes. El más cercano a completarse es **"Semana de oro"**: Isabel Sánchez ya lleva 1.320 pts y necesita 1.500, le quedan solo 180. El equipo completo está al 71% del incentivo grupal.'
  }
  if (m.includes('consejo') || m.includes('recomend') || m.includes('qué hago') || m.includes('que hago')) {
    return 'Para cerrar bien el día os recomiendo enfocaos en el **Tartar de atún** — solo 4 vendidos y el objetivo es 12. Si cada camarero sugiere uno en las próximas mesas lo podéis alcanzar. También conviene presionar con los **postres**, que están al 60%.'
  }
  if (m.includes('hola') || m.includes('buenas') || m.includes('hey')) {
    return '¡Hola! Soy el asistente de **Le Coco**. Puedo decirte cómo van las ventas, el ranking del equipo, los objetivos del día o cualquier duda sobre el negocio. ¿En qué te ayudo?'
  }
  if (m.includes('gracias') || m.includes('perfecto') || m.includes('genial')) {
    return 'De nada. Recuerda que también recibirás un resumen completo por WhatsApp al cierre del servicio. ¡Buen servicio!'
  }

  return 'Entendido. Basándome en los datos del día, todo apunta a un buen cierre. ¿Quieres que profundice en ventas, ranking del equipo, objetivos de platos o el estado de los incentivos?'
}

function now() {
  return new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
}

export default function ChatAgent() {
  const [open, setOpen]       = useState(false)
  const [msgs, setMsgs]       = useState<Message[]>([
    { role: 'agent', text: '¡Hola! Soy el asistente de **Le Coco**. Puedo ayudarte con ventas, ranking, objetivos del día y mucho más. ¿Qué quieres saber?', ts: now() }
  ])
  const [input, setInput]     = useState('')
  const [typing, setTyping]   = useState(false)
  const bottomRef             = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [msgs, typing])

  function send(text?: string) {
    const msg = (text ?? input).trim()
    if (!msg) return
    setInput('')
    setMsgs(p => [...p, { role: 'user', text: msg, ts: now() }])
    setTyping(true)
    setTimeout(() => {
      setTyping(false)
      setMsgs(p => [...p, { role: 'agent', text: getAgentReply(msg), ts: now() }])
    }, 900 + Math.random() * 600)
  }

  function renderText(t: string) {
    return t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  }

  return (
    <>
      {/* Botón flotante */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-2xl font-medium text-sm transition-all hover:scale-105 active:scale-95"
          style={{ background: 'linear-gradient(135deg,#C9A84C,#E8C97A)', color: '#0A0A0F' }}>
          <Bot size={18} />
          Asistente LE COCO
        </button>
      )}

      {/* Panel de chat */}
      {open && (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col rounded-2xl shadow-2xl overflow-hidden"
          style={{
            width: 'min(400px, calc(100vw - 2rem))',
            height: 'min(580px, calc(100vh - 5rem))',
            background: '#12121A',
            border: '1px solid rgba(201,168,76,0.25)',
          }}>

          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-3 flex-shrink-0"
            style={{ background: 'linear-gradient(135deg,rgba(201,168,76,0.15),rgba(201,168,76,0.05))', borderBottom: '1px solid rgba(201,168,76,0.15)' }}>
            <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ background: 'rgba(201,168,76,0.2)' }}>
              <Bot size={16} style={{ color: '#C9A84C' }} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold" style={{ color: '#E8C97A' }}>Asistente Le Coco</div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="text-xs text-white/40">En línea</span>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-white/40 hover:text-white/70">
              <X size={16} />
            </button>
          </div>

          {/* Mensajes */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
            {msgs.map((m, i) => (
              <div key={i} className={`flex gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {m.role === 'agent' && (
                  <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                    style={{ background: 'rgba(201,168,76,0.15)' }}>
                    <Bot size={13} style={{ color: '#C9A84C' }} />
                  </div>
                )}
                <div className="max-w-[80%]">
                  <div className="px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed"
                    style={m.role === 'agent'
                      ? { background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.85)', borderRadius: '4px 18px 18px 18px' }
                      : { background: 'linear-gradient(135deg,#C9A84C,#E8C97A)', color: '#0A0A0F', borderRadius: '18px 4px 18px 18px' }}
                    dangerouslySetInnerHTML={{ __html: renderText(m.text) }}
                  />
                  <div className="text-xs text-white/20 mt-1 px-1">{m.ts}</div>
                </div>
              </div>
            ))}

            {typing && (
              <div className="flex gap-2 justify-start">
                <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(201,168,76,0.15)' }}>
                  <Bot size={13} style={{ color: '#C9A84C' }} />
                </div>
                <div className="px-4 py-3 rounded-2xl text-sm flex gap-1 items-center"
                  style={{ background: 'rgba(255,255,255,0.06)', borderRadius: '4px 18px 18px 18px' }}>
                  <span className="w-1.5 h-1.5 rounded-full bg-white/40 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-white/40 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-white/40 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Sugerencias */}
          {msgs.length <= 2 && !typing && (
            <div className="px-4 pb-2 flex gap-2 overflow-x-auto flex-shrink-0 scrollbar-hide">
              {SUGERENCIAS.slice(0, 3).map(s => (
                <button key={s} onClick={() => send(s)}
                  className="flex-shrink-0 text-xs px-3 py-1.5 rounded-full transition-all hover:opacity-80"
                  style={{ background: 'rgba(201,168,76,0.1)', color: '#C9A84C', border: '1px solid rgba(201,168,76,0.25)', whiteSpace: 'nowrap' }}>
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="px-3 pb-3 flex-shrink-0" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="flex gap-2 pt-3">
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && send()}
                placeholder="Pregunta algo…"
                className="flex-1 px-4 py-2.5 rounded-xl text-sm outline-none placeholder-white/25"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff' }}
              />
              <button onClick={() => send()}
                disabled={!input.trim() || typing}
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all disabled:opacity-30 hover:scale-105 active:scale-95"
                style={{ background: 'linear-gradient(135deg,#C9A84C,#E8C97A)' }}>
                <Send size={15} style={{ color: '#0A0A0F' }} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
