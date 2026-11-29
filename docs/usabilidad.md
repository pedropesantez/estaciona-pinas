# Revisión de usabilidad · Fase I

## Datos de la revisión
- **Fecha:** 29/11/2026
- **Participante:** padre de un integrante del equipo, ajeno al desarrollo de la aplicación.
- **Qué hizo:** recorrió la aplicación desde la página de inicio, sin ayuda del equipo, y comentó lo que no le resultaba claro.
- **Dispositivo:** computadora con Google Chrome.

## Dificultades encontradas
| # | Dónde | Qué pasó |
|---|---|---|
| 1 | Inicio, botón principal | El botón **"Ver tarifas"** no dejaba claro que desde ahí se reserva un estacionamiento. Sugirió un nombre que indique la acción. |
| 2 | Plazas / zonas | Las zonas ("Zona Centro", "Zona Mercado") no indican **calles de referencia**, lo que dificulta saber dónde está cada plaza. |

## Mejoras aplicadas
| Dificultad | Mejora | Commit |
|---|---|---|
| 1 | El botón principal de inicio pasó de "Ver tarifas" a **"Reservar estacionamiento"**. Se descartó "Adquirir estacionamiento" porque la aplicación no realiza pagos, solo reservas. | `960c679` |

## Mejoras pendientes
| Dificultad | Propuesta | Motivo |
|---|---|---|
| 2 | Agregar a cada plaza las calles de referencia de su zona. | Queda para una próxima versión; requiere añadir un campo al modelo de plazas y al formulario de administración. |

## Comprobaciones de accesibilidad y adaptación
Revisadas el 29/11/2026 con apoyo de Claude (IA).

| Aspecto | Resultado |
|---|---|
| Navegación con teclado | ✅ Funciona correctamente |
| Foco visible | ⚠️ El contorno amarillo casi no se veía sobre fondos claros. Corregido (ver mejora 3) |
| Etiquetas de los campos | ✅ Funciona correctamente |
| Mensajes de error y listas vacías | ✅ Funciona correctamente |
| Vista móvil | ✅ Funciona correctamente |
| Legibilidad | ✅ Funciona correctamente |

**Mejora 3:** el contorno de foco pasó de amarillo a azul oscuro para que se distinga mejor. Commit: `8eb3497`.
