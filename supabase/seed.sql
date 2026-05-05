-- LE COCO - Datos ficticios para demo
-- Run AFTER schema.sql

-- Restaurante
insert into restaurantes (id, nombre, direccion, ciudad) values
  ('11111111-1111-1111-1111-111111111111', 'Le Coco - Salamanca', 'Calle de Serrano 41', 'Madrid');

-- Empleados (8 empleados + 1 admin)
insert into empleados (id, restaurante_id, nombre, apellido, email, rol, puntos_totales) values
  ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'Carlos', 'Martínez', 'admin@lecoco.es', 'admin', 0),
  ('aaaaaaaa-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'Lucía', 'García', 'lucia@lecoco.es', 'empleado', 1240),
  ('aaaaaaaa-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111', 'Marcos', 'López', 'marcos@lecoco.es', 'empleado', 980),
  ('aaaaaaaa-0000-0000-0000-000000000004', '11111111-1111-1111-1111-111111111111', 'Sofía', 'Fernández', 'sofia@lecoco.es', 'empleado', 1105),
  ('aaaaaaaa-0000-0000-0000-000000000005', '11111111-1111-1111-1111-111111111111', 'Alejandro', 'Ruiz', 'alejandro@lecoco.es', 'empleado', 870),
  ('aaaaaaaa-0000-0000-0000-000000000006', '11111111-1111-1111-1111-111111111111', 'Isabel', 'Sánchez', 'isabel@lecoco.es', 'empleado', 1320),
  ('aaaaaaaa-0000-0000-0000-000000000007', '11111111-1111-1111-1111-111111111111', 'Pablo', 'González', 'pablo@lecoco.es', 'empleado', 760),
  ('aaaaaaaa-0000-0000-0000-000000000008', '11111111-1111-1111-1111-111111111111', 'Elena', 'Díaz', 'elena@lecoco.es', 'empleado', 1050),
  ('aaaaaaaa-0000-0000-0000-000000000009', '11111111-1111-1111-1111-111111111111', 'Javier', 'Moreno', 'javier@lecoco.es', 'empleado', 920);

-- Productos
insert into productos (id, restaurante_id, nombre, categoria, precio, puntos_base, es_premium) values
  ('bbbbbbbb-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'Croquetas de jamón ibérico', 'Entrantes', 8.50, 2, false),
  ('bbbbbbbb-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'Tataki de atún rojo', 'Entrantes', 16.00, 4, true),
  ('bbbbbbbb-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111', 'Ensalada Le Coco', 'Entrantes', 9.00, 2, false),
  ('bbbbbbbb-0000-0000-0000-000000000004', '11111111-1111-1111-1111-111111111111', 'Tartar de vaca madurada', 'Principales', 22.00, 5, true),
  ('bbbbbbbb-0000-0000-0000-000000000005', '11111111-1111-1111-1111-111111111111', 'Risotto de boletus', 'Principales', 17.00, 3, false),
  ('bbbbbbbb-0000-0000-0000-000000000006', '11111111-1111-1111-1111-111111111111', 'Dorada a la sal', 'Principales', 24.00, 5, true),
  ('bbbbbbbb-0000-0000-0000-000000000007', '11111111-1111-1111-1111-111111111111', 'Solomillo con foie', 'Principales', 28.00, 6, true),
  ('bbbbbbbb-0000-0000-0000-000000000008', '11111111-1111-1111-1111-111111111111', 'Coulant de chocolate', 'Postres', 7.50, 2, false),
  ('bbbbbbbb-0000-0000-0000-000000000009', '11111111-1111-1111-1111-111111111111', 'Tarta de queso La Viña', 'Postres', 7.00, 2, false),
  ('bbbbbbbb-0000-0000-0000-000000000010', '11111111-1111-1111-1111-111111111111', 'Copa de vino Ribera', 'Bebidas', 5.50, 1, false),
  ('bbbbbbbb-0000-0000-0000-000000000011', '11111111-1111-1111-1111-111111111111', 'Botella Vega Sicilia', 'Bebidas', 95.00, 10, true),
  ('bbbbbbbb-0000-0000-0000-000000000012', '11111111-1111-1111-1111-111111111111', 'Agua mineral', 'Bebidas', 2.50, 0, false);

-- Objetivos del mes actual
insert into objetivos (restaurante_id, tipo, importe_objetivo, fecha) values
  ('11111111-1111-1111-1111-111111111111', 'diario', 3200.00, current_date),
  ('11111111-1111-1111-1111-111111111111', 'mensual', 72000.00, date_trunc('month', current_date)::date);

-- Incentivos activos
insert into incentivos (restaurante_id, titulo, descripcion, tipo, objetivo_puntos, recompensa, recompensa_puntos, fecha_inicio, fecha_fin) values
  ('11111111-1111-1111-1111-111111111111',
   '🏆 Rey del Mes',
   'El empleado con más puntos este mes gana una cena para dos en el restaurante',
   'individual', 5000, 'Cena para 2 personas', 500,
   date_trunc('month', current_date)::date,
   (date_trunc('month', current_date) + interval '1 month - 1 day')::date),
  ('11111111-1111-1111-1111-111111111111',
   '🍾 Sommelier Star',
   'Vende 10 botellas de vino premium esta semana y gana un bono de 50€',
   'individual', 100, 'Bono regalo 50€', 200,
   current_date, current_date + 7),
  ('11111111-1111-1111-1111-111111111111',
   '🎯 Equipo Imparable',
   'Si el equipo supera 2.500€ en ventas hoy, todos ganan puntos extra',
   'equipo', 200, '100 puntos extra para todos', 100,
   current_date, current_date);
