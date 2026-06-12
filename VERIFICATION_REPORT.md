# Verificación v10 - Panel admin operativo

## Cambios aplicados

- Panel admin reorganizado desde cero con secciones útiles para el restaurante:
  - Resumen
  - Reservas
  - Mensajes y opiniones
  - Carta
  - Menú del día
  - Ajustes
- Eliminadas las secciones Galería y Usuarios del panel.
- Eliminada la página pública Galería y su enlace del menú principal.
- Dashboard reducido a métricas accionables: reservas pendientes, mensajes sin leer, opiniones sin responder y estado del menú del día.
- Reservas con explicación de valor, filtros por estado/fecha, búsqueda y cambio de estado.
- Mensajes como bandeja de trabajo con filtros, respuesta por email y estado leído/no leído/archivado.
- Opiniones separadas dentro de Mensajes y opiniones, con respuesta pública del restaurante y media visible.
- Carta con crear/editar, buscar, ordenar, ocultar/mostrar, destacar, alérgenos e imagen principal.
- Menú del día separado de la carta, con fecha automática y control mostrar/ocultar.

## Verificación técnica realizada

- `npm install --no-audit --no-fund` ejecutado correctamente.
- `npm run typecheck` ejecutado correctamente.
- `npm run build` compiló correctamente y generó rutas sin `/galeria`, `/admin/galeria` ni `/admin/usuarios`.

## Rutas admin finales

- `/admin`
- `/admin/reservas`
- `/admin/mensajes`
- `/admin/carta`
- `/admin/menu-dia`
- `/admin/ajustes`

## Nota

Las pruebas reales de Supabase dependen de ejecutar `supabase/schema.sql`, configurar `.env.local`, crear el usuario en Authentication y autorizar su email en `NEXT_PUBLIC_ADMIN_EMAILS` o `profiles`.
