# Avance 05 · Visitas en NoSQL

**Camino elegido: B · Firebase (Cloud Firestore como Backend as a Service)**

## Por qué Firebase y no MongoDB detrás de la API

La decisión sale de cómo se usan las pantallas en terreno:

| Lo que necesitan las pantallas | Por qué Firebase |
|---|---|
| **Pestaña Visitas**: debe mostrar la visita recién registrada sin cerrar la app | Firestore entrega tiempo real con `onSnapshot`: `escucharVisitas` recibe cada cambio sin recargar ni hacer *polling*. Con MongoDB detrás de la API habría que consultar cada cierto tiempo. |
| **Ficha**: historial de visitas de un solo paciente | Una consulta con `where('pacienteId', '==', id)` sobre la misma colección, también en tiempo real. |
| **Formulario**: guardar en segundos, con señal intermitente | La app escribe directo en Firestore (`addDoc`): no hay una API intermedia que despertar. La API de Render puede tardar ~50 s en despertar. |
| **Seguridad sin servidor propio** | Las reglas de `firestore.rules` validan cada visita en la base. Lo que no se permite queda bloqueado. |
| **Consultas** | Las pantallas solo listan por fecha y filtran por paciente. No hacen falta agregaciones complejas, que son el punto fuerte de MongoDB. |

Los **pacientes** siguen en PostgreSQL detrás de la API de la Unidad I (datos relacionales: pacientes, dueños, atenciones). Las **visitas**, que se crean en terreno y crecen rápido, van a NoSQL. Las dos bases conviven.

## Modelo del documento

Colección `visitas`; un documento por visita:

```json
{
  "pacienteId": 9,
  "pacienteNombre": "Max",
  "predio": "Fundo Los Aromos, Dalcahue",
  "motivo": "Vacunación",
  "observaciones": "Dueño pide control en 6 meses",
  "fecha": "<timestamp del servidor>"
}
```

- **Embebido** (regla práctica: *lo que se lee junto, se guarda junto*). La tarjeta del historial muestra paciente, predio y motivo de una sola lectura.
- `pacienteId` **referencia** al paciente de PostgreSQL; `pacienteNombre` se copia para listar sin consultar la API.
- `fecha` la pone el servidor (`serverTimestamp()`), no el reloj del teléfono.
- El `id` del documento lo genera Firestore.

## Validación (reglas de Firestore)

Archivo [`firestore.rules`](../../firestore.rules):

- **Crear**: solo con los 6 campos exactos (`hasOnly` + `hasAll`), `pacienteId` entero positivo, `predio` y `motivo` no vacíos (máx. 120), `observaciones` máx. 500 y `fecha == request.time`. **Una visita sin predio se rechaza.**
- **Editar y borrar**: prohibido (registro clínico).
- **Leer**: permitido, con consultas de máximo 50 documentos.
- **Cualquier otra colección**: bloqueada. **No** se usa `allow read, write: if true`.

La app valida lo mismo antes de enviar (formulario), y la base lo vuelve a validar: si alguien se salta la app, la regla lo detiene.

## Archivos

| Archivo | Qué hace |
|---|---|
| `src/services/firebase.ts` | Inicializa Firebase con las variables `EXPO_PUBLIC_FIREBASE_*` del `.env` |
| `src/services/visitas.ts` | Tipo `Visita`, `registrarVisita` (addDoc) y `escucharVisitas` (onSnapshot) |
| `src/hooks/useVisitas.ts` | Hook que escucha las visitas (todas o de un paciente) |
| `src/app/visita/nueva.tsx` | Formulario: predio y motivo obligatorios, observaciones opcionales |
| `src/app/(tabs)/visitas.tsx` | Pestaña Visitas: historial en tiempo real |
| `src/app/paciente/[id].tsx` | "Registrar visita" abre el formulario; historial del paciente (reto opcional) |
| `firestore.rules` | Reglas de seguridad |

## Claves fuera de GitHub

- `.env` está en `.gitignore`; en el repositorio solo va `.env.example` sin valores.
- La configuración web de Firebase no es una contraseña: la seguridad real la dan las reglas.

## Checklist del registro de visitas

- [ ] El formulario no deja guardar sin predio ni motivo.
- [ ] Al guardar, el botón muestra que está cargando y vuelve a la ficha.
- [x] La visita aparece en la colección `visitas` (consola de Firebase).
- [ ] La pestaña Visitas la muestra sin cerrar la app.
- [x] Una visita sin predio se rechaza: probado contra la base real, Firestore responde `permission-denied`.
- [x] Ninguna clave en GitHub (`.env` ignorado) y ninguna base abierta con `allow read, write: if true`.

## Estado de la base

- Proyecto Firebase: `vet-terreno` · Firestore `(default)` en `southamerica-east1`, modo producción.
- Reglas de `firestore.rules` publicadas en la consola.
- Prueba de conexión: lectura de `visitas` permitida; visita sin predio rechazada.

## Evidencia

Capturas tomadas en la vista web de la app (Expo, tamaño de teléfono), guardando en la base real `vet-terreno`.

| Formulario | Pestaña Visitas |
|:---:|:---:|
| <img src="formulario-visita.jpg" alt="Formulario de nueva visita completado" width="280" /> | <img src="pestana-visitas.jpg" alt="Pestaña Visitas con la visita guardada en tiempo real" width="280" /> |

### Colección `visitas` en la consola de Firebase

<img src="coleccion-firebase.png" alt="Documento de la colección visitas en la consola de Firebase" width="800" />
