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

## Requisitos
**Funcionales**
- RF1. El visitante consulta el catálogo de tarifas, su detalle y los horarios disponibles sin iniciar sesión.
- RF2. Una persona se registra con nombre, celular, correo y contraseña; el registro siempre crea un cliente.
- RF3. El usuario inicia y cierra sesión con correo y contraseña (Firebase Authentication).
- RF4. El cliente reserva una plaza eligiendo tarifa, fecha, plaza, horario e indicando la placa del vehículo.
- RF5. El sistema rechaza horarios ocupados, pasados o fuera del horario de atención de la plaza.
- RF6. El cliente consulta sus reservas, filtra por estado y cancela las confirmadas antes de su inicio.
- RF7. El administrador crea, edita, activa y desactiva tarifas (servicios).
- RF8. El administrador crea, edita, activa y desactiva plazas, con su zona, horario, días de atención y tarifas compatibles.
- RF9. El administrador consulta las reservas por fecha y estado, las cancela y marca como atendidas las que ya terminaron.

**No funcionales**
- RNF1. Los datos se guardan en Cloud Firestore y se protegen con reglas de acceso por rol y propiedad.
- RNF2. La interfaz se adapta a móvil y escritorio y se puede usar con teclado.
- RNF3. Los formularios validan los campos y muestran mensajes de error, éxito y listas vacías.
- RNF4. Las fechas usan la zona horaria del negocio (America/Guayaquil).

## Flujo de reserva
1. El visitante entra a **Tarifas** y elige una (por ejemplo, "Estacionamiento 1 hora").
2. En el **detalle** ve las plazas compatibles y pulsa *Consultar disponibilidad y reservar*.
3. **Elige la fecha** y **la plaza**; la aplicación muestra los horarios **libres**, **ocupados** y **pasados**.
4. **Elige un horario libre.** Si no tiene sesión, se le pide **ingresar** o **crear una cuenta**.
5. **Escribe la placa** y **confirma**. El sistema vuelve a consultar Firestore y valida las reglas; si el horario se ocupó, rechaza la reserva.
6. La reserva se guarda como **CONFIRMADA** y aparece en **Mis reservas**.
7. El cliente puede **cancelarla antes de su inicio**; el horario queda libre otra vez.
8. El administrador la ve en **Administración → Reservas** y, cuando termina, la **marca como atendida**.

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
1. Crear un proyecto y una app web. Usar `src/environments/environment.example.ts` como plantilla: copiar sus valores en `src/environments/environment.ts` y reemplazarlos por la configuración de la app web.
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

## Del prototipo HTML a Angular
**1. Prototipo (`prototipo-html/`).** Primera interfaz en una sola página, hecha con:
- **HTML semántico:** `header`, `nav`, `main`, secciones para inicio, tarifas, reservar y mis reservas, `form` y `footer`.
- **CSS adaptable:** diseño para móvil con `@media` para pantallas más anchas y menú desplegable.
- **JavaScript:** buscador de tarifas, cálculo de horarios cada 30 minutos, regla de solapamiento (`haySolape`), validación de la placa y cancelación. Los datos eran de ejemplo y las reservas se guardaban solo en memoria (se perdían al recargar).

**2. Aplicación Angular (`src/`).** Se conservaron el diseño, los textos y las reglas del prototipo, y se cambió:
- Cada sección pasó a ser un **componente** con su propia **ruta** (`/tarifas`, `/reservar/:id`, `/mis-reservas`, `/admin`...).
- Los datos de ejemplo se reemplazaron por **Cloud Firestore**, accedido solo mediante **servicios** (`core/services`).
- Se agregaron **Firebase Authentication**, roles (cliente y administrador), **guards** de rutas y **reglas de seguridad** de Firestore.
- Los formularios pasaron a **formularios reactivos** con validaciones y mensajes.
- Las funciones de fechas y de solapamiento se movieron a `core/utils` (`fecha.util.ts` y `reglas-reserva.ts`) para usarlas en toda la aplicación.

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

### Revisión de usabilidad
Registro de la revisión con una persona ajena al desarrollo y de las mejoras aplicadas: [`docs/usabilidad.md`](docs/usabilidad.md).


## Uso de inteligencia artificial
- **Herramienta:** Claude (Anthropic).
- **Finalidad:** apoyo en el diseño de la solución y en la generación de código base.
- **Partes asistidas:** estructura del proyecto Angular, servicios de acceso a Firebase, reglas de reserva y de solapamiento, reglas de Firestore, prototipo HTML/CSS/JS, redacción del README y bocetos de las pantallas.
- **Tipo de ayuda:** generación de borradores de código y explicación de conceptos.
- **Verificaciones realizadas:** el equipo leyó y adaptó el código, publicó las reglas en Firebase, probó manualmente los flujos de visitante, cliente y administrador con cuentas ficticias, comprobó el rechazo de horarios ocupados y la liberación al cancelar.
- Todo el código fue revisado, ejecutado y comprendido por el equipo, que puede explicarlo en la sustentación.

## Control de versiones
Ramas `main` y `develop`; trabajo en `feature/*`. Commits convencionales. Etiqueta de entrega: `fase-1`.