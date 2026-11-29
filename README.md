# EstacionaPiñas · Plataforma Web para Gestión de Servicios y Reservas

Proyecto integrador de Programación Web. Contexto elegido: **reserva de estacionamientos en Piñas (El Oro)**.
Estado: **Fase I (Angular + Firebase)** · etiqueta `fase-1`.

## Integrantes
| Nombre | Responsabilidad principal |
|---|---|
| Pedro Pesántez | Creación de modelos |
| Cristhian Añazco | Despliegue |

## Contexto y problemática
La gestión de plazas de estacionamiento se hace de forma manual: hay cruces de horarios y no hay trazabilidad.
La plataforma centraliza las tarifas, la disponibilidad de las plazas y las reservas.

## Equivalencia con el proyecto
- **Servicio** = tarifa de estacionamiento (nombre, descripción, duración, precio).
- **Recurso reservable** = plaza de estacionamiento (zona, horario y días de atención, servicios compatibles).
- **Reserva** = plaza + servicio + fecha/hora + placa del vehículo. Estados: `CONFIRMADA`, `CANCELADA`, `ATENDIDA`.

## Roles
- **Visitante:** consulta tarifas y disponibilidad; puede registrarse o ingresar.
- **Cliente:** reserva, consulta sus reservas y cancela las propias antes de que inicien.
- **Administrador:** gestiona servicios, plazas, disponibilidad y reservas (cancelar, marcar atendida).

## Regla de negocio central
Una plaza no puede tener dos reservas activas con horarios superpuestos.
Hay solapamiento cuando `nuevoInicio < finExistente && nuevoFin > inicioExistente`.
Una reserva puede empezar exactamente cuando termina otra. Las canceladas liberan el horario.
Ejemplo: con una reserva de 10:00 a 10:30, se rechaza 10:15–10:45 y se acepta 10:30–11:00.
Otras validaciones: servicio y plaza activos y compatibles, inicio futuro, intervalo dentro del horario de atención y placa válida.
Los cambios en servicios o plazas no modifican reservas existentes (cada reserva guarda su propia copia de duración, precio y datos).
La disponibilidad se publica en la colección `ocupaciones`, sin datos personales.

**Zona horaria del negocio:** `America/Guayaquil` (UTC-5, sin horario de verano). La interfaz y lo guardado en Firestore usan el mismo criterio (`src/app/core/utils/fecha.util.ts`).

## Tecnologías y versiones
Angular 22 · TypeScript 6 · Firebase JS SDK 13 (Authentication + Cloud Firestore) · Node 22 · HTML, CSS y JavaScript para el prototipo.

## Instalación y ejecución
```bash
git clone https://github.com/pedropesantez/estaciona-pinas.git
cd estaciona-pinas
npm install
# editar src/environments/environment.ts con la configuración de Firebase
npm start        # http://localhost:4200
npm run build    # compilación de producción
```

## Configuración de Firebase
1. Crear un proyecto y una app web; copiar la configuración en `src/environments/environment.ts`.
2. Authentication → activar **Correo/contraseña**.
3. Firestore Database → crear la base de datos.
4. Publicar `firestore.rules` (consola → Reglas, o `firebase deploy --only firestore:rules`).
5. Publicar la app: `ng build` y `firebase deploy`.

## Asignación controlada del rol administrador
Todo registro crea un **cliente**. Para crear un administrador: registrar la cuenta en la app, abrir Firestore → `usuarios/{uid}` y cambiar `rol` a `administrador`.
Las reglas impiden que una persona se asigne ese rol por sí misma.
Con la sesión de administrador, *Servicios y tarifas → Cargar datos de demostración* crea datos ficticios.

## Cuentas de prueba
Existen cuentas ficticias de prueba: un administrador y dos clientes.
Sus credenciales se entregan por el canal privado de la actividad en AVAC y no se publican en este repositorio.

## Estructura
- `prototipo-html/`: primera interfaz en HTML, CSS y JavaScript.
- `src/app/core/`: modelos, utilidades, reglas de reserva, servicios de Firebase y guards.
- `src/app/features/`: pantallas (inicio, catálogo, detalle, reservar, mis reservas, ingreso, registro, administración).
- `firestore.rules`, `firebase.json`: seguridad y publicación.

## Mapa de navegación
`/` Inicio · `/tarifas` Catálogo → `/tarifas/:id` Detalle → `/reservar/:id` Reserva · `/ingresar` · `/registro` · `/mis-reservas` (cliente) · `/admin/reservas`, `/admin/servicios`, `/admin/plazas` (administrador).

## Bocetos
Bocetos de las pantallas principales. Están en [`docs/bocetos`](docs/bocetos).

| Pantalla | Boceto |
|---|---|
| Catálogo | ![Catálogo](docs/bocetos/01-catalogo.svg) |
| Detalle | ![Detalle](docs/bocetos/02-detalle.svg) |
| Disponibilidad | ![Disponibilidad](docs/bocetos/03-disponibilidad.svg) |
| Reserva | ![Reserva](docs/bocetos/04-reserva.svg) |
| Mis reservas | ![Mis reservas](docs/bocetos/05-mis-reservas.svg) |
| Acceso | ![Acceso](docs/bocetos/06-acceso.svg) |
| Administración | ![Administración](docs/bocetos/07-administracion.svg) |

## Modelo de datos (Firestore)
- `usuarios/{uid}`: nombre, email, telefono, rol, creadoEn.
- `servicios/{id}`: nombre, descripcion, duracionMin, precio, activo.
- `recursos/{id}`: nombre, zona, descripcion, horaApertura, horaCierre, diasAtencion[], serviciosIds[], activo.
- `reservas/{id}`: usuarioId, clienteNombre, placa, servicioId/Nombre, precio, recursoId/Nombre, zona, inicio, fin, estado.
- `ocupaciones/{id}` (mismo id que la reserva): recursoId, usuarioId, inicio, fin.

## Seguridad
Reglas de Firestore por rol y propiedad: el catálogo es público para lectura y solo el administrador lo escribe. Cada cliente lee y cancela únicamente sus reservas. Los estados finales no se modifican.

## Limitaciones conocidas
- La comprobación se hace consultando Firestore justo antes de guardar; no hay control transaccional de solicitudes simultáneas. Se resuelve en la Fase II en el backend.
- Sin pagos, notificaciones, facturación ni cupos grupales (fuera del alcance mínimo).
- Los listados se filtran en el cliente (volumen de datos de demostración).

## Evidencias

Capturas de los flujos principales de la aplicación. Están en la carpeta [`docs/evidencias`](docs/evidencias).

### Disponibilidad de horarios (libres y ocupados)
![Disponibilidad de horarios](docs/evidencias/04-disponibilidad.png)

### Mis reservas
![Mis reservas](docs/evidencias/07-mis-reservas.png)

### Panel de administración
![Reservas en administración](docs/evidencias/12-admin-reservas.png)

## Uso de inteligencia artificial
- **Herramienta:** Claude (Anthropic).
- **Finalidad:** apoyo en el diseño de la solución y en la generación de código base.
- **Partes asistidas:** estructura del proyecto Angular, servicios de acceso a Firebase, reglas de reserva y de solapamiento, reglas de Firestore, prototipo HTML/CSS/JS, redacción del README y bocetos de las pantallas.
- **Tipo de ayuda:** generación de borradores de código y explicación de conceptos.
- **Verificaciones realizadas:** el equipo leyó y adaptó el código, publicó las reglas en Firebase, probó manualmente los flujos de visitante, cliente y administrador con cuentas ficticias, comprobó el rechazo de horarios ocupados y la liberación al cancelar.
- Todo el código fue revisado, ejecutado y comprendido por el equipo, que puede explicarlo en la sustentación.

## Control de versiones
Ramas `main` y `develop`; trabajo en `feature/*`. Commits convencionales. Etiqueta de entrega: `fase-1`.