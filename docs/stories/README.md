# Historias de usuario

Cada historia de este proyecto se documenta en su propio archivo dentro de esta carpeta.

## Formato

- Un archivo por historia.
- Nombre: `HU-XX-nombre.md` (por ejemplo, `HU-01-base-con-tailadmin.md`).
- Estado: uno de `pendiente`, `en curso` o `completada`.
- Criterios de aceptación.
- Tareas.

No se crean archivos de historias hasta que sean entregados. Las historias se implementan de una en una; no se adelantan historias posteriores.

## Plantilla

```markdown
# HU-XX — Nombre de la historia

- **Estado:** pendiente
- **Fase:** Fase N — Nombre de la fase

## Contexto

Breve descripción del problema o necesidad.

## Criterios de aceptación

- [ ] Criterio 1.
- [ ] Criterio 2.

## Tareas

- [ ] Tarea 1.
- [ ] Tarea 2.

## Decisiones y supuestos

- (Anotar aquí decisiones tomadas y supuestos.)

## Preguntas abiertas

- (Anotar aquí lo que no se pueda resolver sin confirmación de CYM.)
```

## Reglas

- El estado solo pasa a `completada` después de verificar los criterios de aceptación y recibir autorización humana.
- Cualquier contradicción o información faltante se registra como pregunta abierta en `docs/plan.md`; no se resuelve por cuenta propia.
- Nunca se guardan secretos (claves, tokens ni `DATABASE_URL` reales) en la documentación.
