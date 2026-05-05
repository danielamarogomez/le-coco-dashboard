import { Empleado, Incentivo, KPIsHoy, Objetivo, ObjetivoProducto, Puja, RankingEntry, RetoEmpleado } from './types'
import { subDays, format } from 'date-fns'

export const RESTAURANTE_ID = 'r1'

// ─── Empleados por restaurante ────────────────────────────────────────────────

export const EMPLEADOS_POR_RESTAURANTE: Record<string, Empleado[]> = {
  r1: [
    { id: 'r1-e1', restaurante_id: 'r1', nombre: 'Lucía',     apellido: 'García',    email: 'lucia@lecoco.es',      rol: 'empleado', activo: true, puntos_totales: 1240 },
    { id: 'r1-e2', restaurante_id: 'r1', nombre: 'Marcos',    apellido: 'López',     email: 'marcos@lecoco.es',     rol: 'empleado', activo: true, puntos_totales: 980  },
    { id: 'r1-e3', restaurante_id: 'r1', nombre: 'Sofía',     apellido: 'Fernández', email: 'sofia@lecoco.es',      rol: 'empleado', activo: true, puntos_totales: 1105 },
    { id: 'r1-e4', restaurante_id: 'r1', nombre: 'Alejandro', apellido: 'Ruiz',      email: 'alejandro@lecoco.es',  rol: 'empleado', activo: true, puntos_totales: 870  },
    { id: 'r1-e5', restaurante_id: 'r1', nombre: 'Isabel',    apellido: 'Sánchez',   email: 'isabel@lecoco.es',     rol: 'empleado', activo: true, puntos_totales: 1320 },
    { id: 'r1-e6', restaurante_id: 'r1', nombre: 'Pablo',     apellido: 'González',  email: 'pablo@lecoco.es',      rol: 'empleado', activo: true, puntos_totales: 760  },
    { id: 'r1-e7', restaurante_id: 'r1', nombre: 'Elena',     apellido: 'Díaz',      email: 'elena@lecoco.es',      rol: 'empleado', activo: true, puntos_totales: 1050 },
    { id: 'r1-e8', restaurante_id: 'r1', nombre: 'Javier',    apellido: 'Moreno',    email: 'javier@lecoco.es',     rol: 'empleado', activo: true, puntos_totales: 920  },
  ],
  r2: [
    { id: 'r2-e1', restaurante_id: 'r2', nombre: 'Valentina', apellido: 'Torres',   email: 'valentina@fellina.es',  rol: 'empleado', activo: true, puntos_totales: 1480 },
    { id: 'r2-e2', restaurante_id: 'r2', nombre: 'Diego',     apellido: 'Navarro',  email: 'diego@fellina.es',      rol: 'empleado', activo: true, puntos_totales: 1120 },
    { id: 'r2-e3', restaurante_id: 'r2', nombre: 'Carmen',    apellido: 'Vega',     email: 'carmen@fellina.es',     rol: 'empleado', activo: true, puntos_totales: 930  },
  ],
  r3: [
    { id: 'r3-e1', restaurante_id: 'r3', nombre: 'Antonio',   apellido: 'Herrera',  email: 'antonio@morenilla.es',  rol: 'empleado', activo: true, puntos_totales: 860  },
    { id: 'r3-e2', restaurante_id: 'r3', nombre: 'Marta',     apellido: 'Jiménez',  email: 'marta@morenilla.es',    rol: 'empleado', activo: true, puntos_totales: 1050 },
    { id: 'r3-e3', restaurante_id: 'r3', nombre: 'Raúl',      apellido: 'Castillo', email: 'raul@morenilla.es',     rol: 'empleado', activo: true, puntos_totales: 740  },
  ],
  r4: [
    { id: 'r4-e1', restaurante_id: 'r4', nombre: 'Natalia',   apellido: 'Romero',   email: 'natalia@anonimo.es',    rol: 'empleado', activo: true, puntos_totales: 1650 },
    { id: 'r4-e2', restaurante_id: 'r4', nombre: 'Sergio',    apellido: 'Blanco',   email: 'sergio@anonimo.es',     rol: 'empleado', activo: true, puntos_totales: 1290 },
    { id: 'r4-e3', restaurante_id: 'r4', nombre: 'Pilar',     apellido: 'Medina',   email: 'pilar@anonimo.es',      rol: 'empleado', activo: true, puntos_totales: 1410 },
  ],
  r5: [
    { id: 'r5-e1', restaurante_id: 'r5', nombre: 'Adrián',    apellido: 'Ortega',   email: 'adrian@gulietta.es',    rol: 'empleado', activo: true, puntos_totales: 990  },
    { id: 'r5-e2', restaurante_id: 'r5', nombre: 'Laura',     apellido: 'Peña',     email: 'laura@gulietta.es',     rol: 'empleado', activo: true, puntos_totales: 1170 },
    { id: 'r5-e3', restaurante_id: 'r5', nombre: 'Miguel',    apellido: 'Ríos',     email: 'miguel@gulietta.es',    rol: 'empleado', activo: true, puntos_totales: 830  },
  ],
  r6: [
    { id: 'r6-e1', restaurante_id: 'r6', nombre: 'Sandra',    apellido: 'Fuentes',  email: 'sandra@lacerda.es',     rol: 'empleado', activo: true, puntos_totales: 780  },
    { id: 'r6-e2', restaurante_id: 'r6', nombre: 'Rubén',     apellido: 'Iglesias', email: 'ruben@lacerda.es',      rol: 'empleado', activo: true, puntos_totales: 920  },
    { id: 'r6-e3', restaurante_id: 'r6', nombre: 'Cristina',  apellido: 'Lozano',   email: 'cristina@lacerda.es',   rol: 'empleado', activo: true, puntos_totales: 1040 },
  ],
  r7: [
    { id: 'r7-e1', restaurante_id: 'r7', nombre: 'Hugo',      apellido: 'Serrano',  email: 'hugo@fellinasoria.es',  rol: 'empleado', activo: true, puntos_totales: 1380 },
    { id: 'r7-e2', restaurante_id: 'r7', nombre: 'Beatriz',   apellido: 'Molina',   email: 'beatriz@fellinasoria.es', rol: 'empleado', activo: true, puntos_totales: 1110 },
    { id: 'r7-e3', restaurante_id: 'r7', nombre: 'Álvaro',    apellido: 'Vargas',   email: 'alvaro@fellinasoria.es', rol: 'empleado', activo: true, puntos_totales: 960  },
  ],
}

export const ADMINS_POR_RESTAURANTE: Record<string, Empleado> = {
  r1: { id: 'r1-admin', restaurante_id: 'r1', nombre: 'Carlos',   apellido: 'Martínez', email: 'admin@lecoco.es',      rol: 'admin', activo: true, puntos_totales: 0 },
  r2: { id: 'r2-admin', restaurante_id: 'r2', nombre: 'Patricia', apellido: 'Rueda',    email: 'admin@fellina.es',      rol: 'admin', activo: true, puntos_totales: 0 },
  r3: { id: 'r3-admin', restaurante_id: 'r3', nombre: 'Tomás',    apellido: 'Cano',     email: 'admin@morenilla.es',    rol: 'admin', activo: true, puntos_totales: 0 },
  r4: { id: 'r4-admin', restaurante_id: 'r4', nombre: 'Lorena',   apellido: 'Pastor',   email: 'admin@anonimo.es',      rol: 'admin', activo: true, puntos_totales: 0 },
  r5: { id: 'r5-admin', restaurante_id: 'r5', nombre: 'Gonzalo',  apellido: 'Delgado',  email: 'admin@gulietta.es',     rol: 'admin', activo: true, puntos_totales: 0 },
  r6: { id: 'r6-admin', restaurante_id: 'r6', nombre: 'Nuria',    apellido: 'Campos',   email: 'admin@lacerda.es',      rol: 'admin', activo: true, puntos_totales: 0 },
  r7: { id: 'r7-admin', restaurante_id: 'r7', nombre: 'Borja',    apellido: 'Esteban',  email: 'admin@fellinasoria.es', rol: 'admin', activo: true, puntos_totales: 0 },
}

// Flat list for /empleado/[id] lookups
export const TODOS_EMPLEADOS: Empleado[] = Object.values(EMPLEADOS_POR_RESTAURANTE).flat()

// Keep legacy alias so existing imports don't break
export const EMPLEADOS: Empleado[] = EMPLEADOS_POR_RESTAURANTE['r1']
export const ADMIN: Empleado = ADMINS_POR_RESTAURANTE['r1']

// Combined avatar colors
export const AVATAR_COLORS: Record<string, string> = {
  // r1 Le Coco
  'r1-e1': '#E8A838', 'r1-e2': '#4A9EDB', 'r1-e3': '#E86B8A',
  'r1-e4': '#6B8EE8', 'r1-e5': '#56C9A0', 'r1-e6': '#E88F56',
  'r1-e7': '#A878E8', 'r1-e8': '#58C4C4', 'r1-admin': '#C9A84C',
  // r2 Fellina
  'r2-e1': '#E86B8A', 'r2-e2': '#6B8EE8', 'r2-e3': '#E8A838', 'r2-admin': '#C9A84C',
  // r3 La Morenilla
  'r3-e1': '#E88F56', 'r3-e2': '#56C9A0', 'r3-e3': '#4A9EDB',  'r3-admin': '#C9A84C',
  // r4 Anónimo
  'r4-e1': '#A878E8', 'r4-e2': '#58C4C4', 'r4-e3': '#E86B8A',  'r4-admin': '#C9A84C',
  // r5 Gulietta
  'r5-e1': '#56C9A0', 'r5-e2': '#E8A838', 'r5-e3': '#6B8EE8',  'r5-admin': '#C9A84C',
  // r6 La Cerda
  'r6-e1': '#E88F56', 'r6-e2': '#4A9EDB', 'r6-e3': '#A878E8',  'r6-admin': '#C9A84C',
  // r7 Fellina Arturo Soria
  'r7-e1': '#4A9EDB', 'r7-e2': '#E86B8A', 'r7-e3': '#58C4C4',  'r7-admin': '#C9A84C',
}

export const EMPLEADOS_LEGACY_IDS: Record<string, string> = {
  'aaaaaaaa-0000-0000-0000-000000000002': 'r1-e1',
  'aaaaaaaa-0000-0000-0000-000000000003': 'r1-e2',
}

export function getInitials(nombre: string, apellido: string) {
  return `${nombre[0]}${apellido[0]}`.toUpperCase()
}

// Generic ranking builder — works for any list of employees
export function getRankingPorRestaurante(restauranteId: string): RankingEntry[] {
  const hour = new Date().getHours()
  const emps = EMPLEADOS_POR_RESTAURANTE[restauranteId] ?? []
  const seed = restauranteId.charCodeAt(1) || 1
  return emps.map((emp, i) => {
    const offset = (i * seed * 17) % 40
    const puntos = Math.max(90 - i * 12 + offset + hour * 2, 20)
    const ventas = Math.max(420 - i * 40 + offset + hour * 15, 80)
    return {
      id: emp.id,
      nombre: emp.nombre,
      apellido: emp.apellido,
      puntos_hoy: puntos,
      ventas_hoy: ventas,
      num_ventas: Math.max(4 - Math.floor(i / 2) + Math.floor(hour / 4), 1),
      posicion: i + 1,
    }
  }).sort((a, b) => b.puntos_hoy - a.puntos_hoy).map((r, i) => ({ ...r, posicion: i + 1 }))
}

// Simulate today's ranking for Le Coco Salamanca (deterministic based on current time)
export function getRankingHoy(): RankingEntry[] {
  const hour = new Date().getHours()
  const base = [
    { id: 'r1-e5', puntos: 87 + hour * 3, ventas: 420 + hour * 18, num_ventas: 4 + Math.floor(hour / 3) },
    { id: 'r1-e1', puntos: 74 + hour * 3, ventas: 380 + hour * 15, num_ventas: 4 + Math.floor(hour / 4) },
    { id: 'r1-e3', puntos: 68 + hour * 2, ventas: 310 + hour * 12, num_ventas: 3 + Math.floor(hour / 4) },
    { id: 'r1-e7', puntos: 61 + hour * 2, ventas: 290 + hour * 11, num_ventas: 3 + Math.floor(hour / 5) },
    { id: 'r1-e8', puntos: 55 + hour * 2, ventas: 265 + hour * 10, num_ventas: 3 + Math.floor(hour / 5) },
    { id: 'r1-e2', puntos: 48 + hour * 2, ventas: 230 + hour * 9,  num_ventas: 2 + Math.floor(hour / 6) },
    { id: 'r1-e4', puntos: 41 + hour,     ventas: 195 + hour * 8,  num_ventas: 2 + Math.floor(hour / 6) },
    { id: 'r1-e6', puntos: 32 + hour,     ventas: 160 + hour * 6,  num_ventas: 2 + Math.floor(hour / 7) },
  ]

  return base.map((b, i) => {
    const emp = EMPLEADOS.find(e => e.id === b.id)!
    return {
      id: emp.id,
      nombre: emp.nombre,
      apellido: emp.apellido,
      puntos_hoy: b.puntos,
      ventas_hoy: b.ventas,
      num_ventas: b.num_ventas,
      posicion: i + 1,
    }
  })
}

export function getKPIsHoy(): KPIsHoy {
  const hour = new Date().getHours()
  const base = 1840
  const increment = hour >= 13 ? (hour - 13) * 180 : 0
  const cenaIncrement = hour >= 20 ? (hour - 20) * 220 : 0
  const ventas = base + increment + cenaIncrement

  return {
    ventas_totales: ventas,
    comensales_totales: Math.floor(ventas / 22.5),
    ticket_medio: 22.5,
    num_ventas: Math.floor(ventas / 22.5),
  }
}

export function getObjetivos(): { diario: Objetivo; mensual: Objetivo } {
  const today = format(new Date(), 'yyyy-MM-dd')
  const monthStart = format(new Date(new Date().getFullYear(), new Date().getMonth(), 1), 'yyyy-MM-dd')

  return {
    diario: { id: '1', tipo: 'diario', importe_objetivo: 3200, fecha: today },
    mensual: { id: '2', tipo: 'mensual', importe_objetivo: 72000, fecha: monthStart },
  }
}

export function getVentasMensuales() {
  return Array.from({ length: 30 }, (_, i) => {
    const date = subDays(new Date(), 29 - i)
    const dow = date.getDay()
    const isWeekend = dow === 0 || dow === 6
    const base = isWeekend ? 3800 : 2800
    const rand = Math.floor(Math.sin(i * 7.3) * 600)
    return {
      fecha: format(date, 'dd/MM'),
      ventas: base + rand,
      objetivo: 3200,
      date: format(date, 'yyyy-MM-dd'),
      dow,
    }
  })
}

// ─── PRESUPUESTO INTELIGENTE ────────────────────────────────────────────────
// Distribuye el objetivo mensual entre los días restantes del mes,
// ponderado por el rendimiento histórico de cada día de la semana.

export interface DiaPlan {
  fecha: string
  dow: number
  label: string
  objetivo: number
  esHoy: boolean
  esPasado: boolean
  ventas?: number
  pct?: number
}

const DOW_LABELS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

export function getPlanInteligente(objetivoMensual: number): {
  objetivoDiarioHoy: number
  dowWeights: number[]
  dias: DiaPlan[]
  ventasAcumuladas: number
  restante: number
  pctMes: number
} {
  const historico = getVentasMensuales()

  // Peso promedio por día de la semana a partir del histórico
  const sumPorDow = Array(7).fill(0)
  const cntPorDow = Array(7).fill(0)
  historico.forEach(d => { sumPorDow[d.dow] += d.ventas; cntPorDow[d.dow]++ })
  const avgPorDow = sumPorDow.map((s, i) => (cntPorDow[i] > 0 ? s / cntPorDow[i] : 2800))
  const totalAvgSemana = avgPorDow.reduce((a, b) => a + b, 0)
  const dowWeights = avgPorDow.map(v => v / totalAvgSemana)  // proporciones que suman 1

  const today = new Date()
  const year  = today.getFullYear()
  const month = today.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  // Ventas acumuladas este mes (simuladas: días pasados del historico cuyo mes coincide)
  // Para la demo usamos el historico de 30 días como proxy
  const diaDelMes = today.getDate()
  const ventasAcumuladas = historico.slice(-diaDelMes + 1).reduce((a, d) => a + d.ventas, 0)
  const restante = Math.max(objetivoMensual - ventasAcumuladas, 0)

  // Días restantes del mes (hoy incluido)
  const diasRestantes = Array.from({ length: daysInMonth - diaDelMes + 1 }, (_, i) => {
    const d = new Date(year, month, diaDelMes + i)
    return { fecha: format(d, 'yyyy-MM-dd'), dow: d.getDay(), label: DOW_LABELS[d.getDay()] }
  })

  // Suma pesos de días restantes
  const sumPesosRestantes = diasRestantes.reduce((a, d) => a + dowWeights[d.dow], 0)

  // Objetivo para cada día restante proporcional a su peso
  const planDias: DiaPlan[] = diasRestantes.map(d => ({
    ...d,
    objetivo: Math.round((restante * dowWeights[d.dow]) / sumPesosRestantes),
    esHoy: d.fecha === format(today, 'yyyy-MM-dd'),
    esPasado: false,
  }))

  // Añadir días pasados del mes con ventas reales (simuladas)
  const diasPasados: DiaPlan[] = Array.from({ length: diaDelMes - 1 }, (_, i) => {
    const d   = new Date(year, month, i + 1)
    const dow = d.getDay()
    const venta = historico[historico.length - (diaDelMes - 1) + i]?.ventas ?? 0
    const obj   = Math.round((objetivoMensual * dowWeights[dow]) / (daysInMonth * (dowWeights.reduce((a,b) => a+b,0)/7)))
    return {
      fecha: format(d, 'yyyy-MM-dd'),
      dow,
      label: DOW_LABELS[dow],
      objetivo: obj,
      esHoy: false,
      esPasado: true,
      ventas: venta,
      pct: Math.round((venta / obj) * 100),
    }
  })

  const todayPlan = planDias.find(d => d.esHoy)
  const objetivoDiarioHoy = todayPlan?.objetivo ?? Math.round(objetivoMensual / daysInMonth)

  return {
    objetivoDiarioHoy,
    dowWeights,
    dias: [...diasPasados, ...planDias],
    ventasAcumuladas,
    restante,
    pctMes: Math.min((ventasAcumuladas / objetivoMensual) * 100, 100),
  }
}

export const INCENTIVOS: Incentivo[] = [
  {
    id: 'cccccccc-0000-0000-0000-000000000001',
    titulo: 'Rey del Mes',
    descripcion: 'El empleado con más puntos este mes gana una cena para dos en el restaurante',
    tipo: 'individual',
    objetivo_puntos: 5000,
    recompensa: 'Cena para 2 personas',
    recompensa_puntos: 500,
    fecha_inicio: format(new Date(new Date().getFullYear(), new Date().getMonth(), 1), 'yyyy-MM-dd'),
    fecha_fin: format(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0), 'yyyy-MM-dd'),
    activo: true,
  },
  {
    id: 'cccccccc-0000-0000-0000-000000000002',
    titulo: 'Sommelier Star',
    descripcion: 'Vende 10 botellas de vino premium esta semana y gana un bono de 50€',
    tipo: 'individual',
    objetivo_puntos: 100,
    recompensa: 'Bono regalo 50€',
    recompensa_puntos: 200,
    fecha_inicio: format(subDays(new Date(), 2), 'yyyy-MM-dd'),
    fecha_fin: format(new Date(Date.now() + 5 * 86400000), 'yyyy-MM-dd'),
    activo: true,
  },
  {
    id: 'cccccccc-0000-0000-0000-000000000003',
    titulo: 'Equipo Imparable',
    descripcion: 'Si el equipo supera 3.200€ en ventas hoy, todos ganan 100 puntos extra',
    tipo: 'equipo',
    objetivo_puntos: 200,
    recompensa: '100 puntos extra para todos',
    recompensa_puntos: 100,
    fecha_inicio: format(new Date(), 'yyyy-MM-dd'),
    fecha_fin: format(new Date(), 'yyyy-MM-dd'),
    activo: true,
  },
]

export function getObjetivosProducto(): ObjetivoProducto[] {
  const h = new Date().getHours()
  const progreso = Math.min((h - 12) / 10, 1)
  return [
    { id: '1', producto: 'Croquetas de jamón ibérico', categoria: 'Entrantes', objetivo: 60, actual: Math.round(38 + 18 * progreso), unidad: 'raciones', color: '#C9A84C' },
    { id: '2', producto: 'Tataki de atún rojo', categoria: 'Entrantes', objetivo: 30, actual: Math.round(12 + 14 * progreso), unidad: 'raciones', color: '#4A9EDB' },
    { id: '3', producto: 'Tartar de vaca madurada', categoria: 'Principales', objetivo: 25, actual: Math.round(9 + 12 * progreso), unidad: 'platos', color: '#E86B8A' },
    { id: '4', producto: 'Dorada a la sal', categoria: 'Principales', objetivo: 20, actual: Math.round(14 + 7 * progreso), unidad: 'platos', color: '#56C9A0' },
    { id: '5', producto: 'Solomillo con foie', categoria: 'Principales', objetivo: 18, actual: Math.round(7 + 9 * progreso), unidad: 'platos', color: '#A878E8' },
    { id: '6', producto: 'Botella Vega Sicilia', categoria: 'Bebidas', objetivo: 8, actual: Math.round(2 + 4 * progreso), unidad: 'botellas', color: '#E88F56' },
    { id: '7', producto: 'Coulant de chocolate', categoria: 'Postres', objetivo: 40, actual: Math.round(22 + 14 * progreso), unidad: 'raciones', color: '#58C4C4' },
    { id: '8', producto: 'Tarta de queso La Viña', categoria: 'Postres', objetivo: 35, actual: Math.round(19 + 12 * progreso), unidad: 'raciones', color: '#E8A838' },
  ]
}

export const RETOS_EMPLEADOS: RetoEmpleado[] = [
  {
    id: 'reto-001',
    titulo: 'Especialista en vinos premium',
    descripcion: 'Vende 3 botellas de vino premium (Vega Sicilia o similar) antes del cierre',
    objetivo_valor: 3,
    unidad: 'botellas',
    recompensa: 'Bono 30€ + 150 puntos',
    destinatarios: ['aaaaaaaa-0000-0000-0000-000000000002', 'aaaaaaaa-0000-0000-0000-000000000006'],
    activo: true,
    fecha_fin: format(new Date(), 'yyyy-MM-dd'),
    progreso: [
      { empleado_id: 'aaaaaaaa-0000-0000-0000-000000000002', nombre: 'Lucía', apellido: 'García', progreso: 2, objetivo: 3 },
      { empleado_id: 'aaaaaaaa-0000-0000-0000-000000000006', nombre: 'Isabel', apellido: 'Sánchez', progreso: 1, objetivo: 3 },
    ],
  },
  {
    id: 'reto-002',
    titulo: 'Rey de los postres',
    descripcion: 'Consigue que 8 de tus mesas pidan postre esta noche',
    objetivo_valor: 8,
    unidad: 'mesas',
    recompensa: '200 puntos extra',
    destinatarios: EMPLEADOS.map(e => e.id),
    activo: true,
    fecha_fin: format(new Date(), 'yyyy-MM-dd'),
    progreso: [
      { empleado_id: 'aaaaaaaa-0000-0000-0000-000000000002', nombre: 'Lucía', apellido: 'García', progreso: 6, objetivo: 8 },
      { empleado_id: 'aaaaaaaa-0000-0000-0000-000000000003', nombre: 'Marcos', apellido: 'López', progreso: 4, objetivo: 8 },
      { empleado_id: 'aaaaaaaa-0000-0000-0000-000000000004', nombre: 'Sofía', apellido: 'Fernández', progreso: 7, objetivo: 8 },
      { empleado_id: 'aaaaaaaa-0000-0000-0000-000000000006', nombre: 'Isabel', apellido: 'Sánchez', progreso: 5, objetivo: 8 },
    ],
  },
]

export const PUJAS_HOY: Puja[] = []

// ─── GRUPO ────────────────────────────────────────────────────────────────────

export interface RestauranteGrupo {
  id: string
  nombre: string
  zona: string
  direccion: string
  color: string
  empleados: number
  objetivoMensual: number
  ventasMes: number
  ventasHoy: number
  objetivoHoy: number
  tendencia: number   // % vs semana pasada
  activo: boolean
}

export const RESTAURANTES_GRUPO: RestauranteGrupo[] = [
  {
    id: 'r1', nombre: 'Le Coco', zona: 'Salamanca', direccion: 'C/ Serrano 41',
    color: '#C9A84C', empleados: 8, objetivoMensual: 72000,
    ventasMes: 48240, ventasHoy: 4280, objetivoHoy: 3200,
    tendencia: 8.4, activo: true,
  },
  {
    id: 'r2', nombre: 'Fellina', zona: 'Chamberí', direccion: 'Caracas 21',
    color: '#E86B8A', empleados: 10, objetivoMensual: 85000,
    ventasMes: 70720, ventasHoy: 5640, objetivoHoy: 3900,
    tendencia: 12.1, activo: true,
  },
  {
    id: 'r3', nombre: 'La Morenilla', zona: 'Chamberí', direccion: 'Caracas 10',
    color: '#E8A838', empleados: 7, objetivoMensual: 55000,
    ventasMes: 31900, ventasHoy: 2870, objetivoHoy: 2500,
    tendencia: -3.2, activo: true,
  },
  {
    id: 'r4', nombre: 'Anónimo Club', zona: 'Chamberí', direccion: 'Caracas 21',
    color: '#A878E8', empleados: 12, objetivoMensual: 95000,
    ventasMes: 68400, ventasHoy: 7200, objetivoHoy: 4800,
    tendencia: 5.7, activo: true,
  },
  {
    id: 'r5', nombre: 'Gulietta', zona: 'Conde Orgaz', direccion: 'P.M. Rodrigo 7',
    color: '#56C9A0', empleados: 9, objetivoMensual: 68000,
    ventasMes: 50320, ventasHoy: 3950, objetivoHoy: 3100,
    tendencia: 2.3, activo: true,
  },
  {
    id: 'r6', nombre: 'La Cerda', zona: 'Chueca', direccion: 'Barbieri 15',
    color: '#E88F56', empleados: 8, objetivoMensual: 62000,
    ventasMes: 38440, ventasHoy: 3120, objetivoHoy: 2800,
    tendencia: -1.8, activo: true,
  },
  {
    id: 'r7', nombre: 'Fellina Arturo Soria', zona: 'Arturo Soria', direccion: 'Diego Ayllón 16',
    color: '#4A9EDB', empleados: 11, objetivoMensual: 78000,
    ventasMes: 58500, ventasHoy: 4780, objetivoHoy: 3600,
    tendencia: 9.0, activo: true,
  },
]
