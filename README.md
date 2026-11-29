# Solum · onboarding de Mycelium

Prototipo de la primera versión del onboarding de [Mycelium](https://mycelium-ai.co), pensado como framework: un mismo recorrido de cinco pasos para cualquier área de la empresa y para los tres perfiles de persona. Cada área es un archivo JSON; agregar o cambiar un área no toca el código.

**Prototipo:** https://solum.alinedlabs.co

Datos de ejemplo de Andina Alimentos, la empresa ficticia del PDF "Mycelium por dentro". Nada se conecta ni se envía.

## Qué demuestra

| | Jefe de empresa (superadmin) | Usuario normal | Persona individual |
|---|---|---|---|
| 1 · Qué es esto | El segundo cerebro en una pantalla y lo que Mycelium no hace | Llega por invitación: su honguito, qué puede preguntar y qué no ve | Su espacio, que nadie más ve |
| 2 · Entrevista | 4 preguntas; cada respuesta llena "Lo que ya sabe tu cerebro" | 3 preguntas sobre su rol | 4 preguntas personales |
| 3 · Conectar | Con botones, sin terminal. Antes de cada permiso: qué lee el honguito y qué no. Trabajo real mientras espera | No conecta: el superadmin ya lo hizo. Ve qué incluye su acceso | Sus notas, agenda y diario |
| 4 · Primer resultado | El honguito arma el tablero, encuentra lo que se estaba pasando y prepara un borrador con fuentes: aprobar, corregir o descartar | Lo mismo, desde su área | Maitake muestra lo que se repite y ordena la entrada de hoy |
| 5 · Primera pregunta | Respuesta con fuente, dice si no sabe y con quién hablar | Igual, dentro de su permiso: lo de otra área sale restringido, con lo compartido y a quién pedirlo | Igual, sobre lo suyo |
| Extra | Roles (superuser o usuario), qué se comparte, vista previa en vivo de lo que ve cada persona e invitaciones | | |

Tres fichas: **Ventas** (Truffle, el único honguito que Mycelium confirmó como funcional), **Finanzas** (Reishi, ficha de ejemplo) y **Personal** (Maitake). El panel de demostración, fuera del producto, cambia de perfil, de área y de paso. Cada vista tiene su URL: `?perfil=usuario&area=ventas&paso=5`.

### El caso de uso completo (Ventas)

1. **La oportunidad olvidada.** Truffle lee correo, WhatsApp y llamadas, arma el pipeline y encuentra que a Mercado El Sol nadie le mandó la propuesta prometida el 17 de noviembre.
2. **El borrador con fuentes.** Truffle prepara el seguimiento con la reunión, la lista de precios y tu forma de escribir. Lo apruebas, lo corriges o lo descartas.
3. **La pregunta con fuente.** "¿Cómo va Hotel Casa Verde?" responde con la llamada citada y con quién hablar. "¿Cuál es el precio del dólar mañana?" responde que no lo sabe y no inventa.

Cada cita abre su documento de ejemplo con la línea citada marcada. Un script verifica que todas las citas apunten a líneas que existen.

## Cómo correrlo

```sh
npm install
npm run dev        # http://localhost:5173
npm run check      # tipos + contrato de las fichas + colores fuera de los tokens
npm run deploy     # check y luego cf deploy (Cloudflare, dominio solum.alinedlabs.co)
```

Requiere Node 22.18 o más reciente. El despliegue usa el CLI `cf` (`cloudflare.config.ts`); no hay configuración de Wrangler.

## Cómo agregar un área

1. Copia `src/fichas/ventas.json` como `src/fichas/marketing.json`.
2. Cambia `id`, `nombre`, `honguito` (y agrégalo en `src/data/honguitos.json` con su imagen en `public/honguitos/`), la entrevista, las fuentes, el primer día, los casos de uso, lo que se comparte y las preguntas sugeridas.
3. Si cita documentos nuevos, agrégalos en `src/data/empresa.json`.
4. `npm run check:fichas` valida el contrato y que cada cita exista.

El recorrido aparece solo en el selector de área. `src/framework/registro.ts` carga las fichas con `import.meta.glob`, así que no hay que tocar código.

| Campo de la ficha | Para qué |
|---|---|
| `honguito`, `guia` | Quién guía (Myko, pasos 1 a 3) y qué honguito toma la palabra (pasos 4 y 5) |
| `entrevista` | Preguntas por perfil; `guardaComo` es la etiqueta en "Lo que ya sabe tu cerebro"; `recomienda` sugiere fuentes |
| `fuentes` | Cada conexión con lo que su honguito lee y no lee, y las líneas que muestra mientras lee |
| `accesoUsuario` | Qué ve y qué no ve el usuario normal, y a quién pedírselo |
| `primerDia` | Tablero, hallazgo ("se te estaba pasando") y borrador, con sus citas |
| `casosDeUso` | Los tres casos que demuestra la ficha |
| `compartir` | Interruptores de lo que esta área comparte con toda la empresa |
| `preguntas` | Sugerencias para la primera pregunta |
| `permisosPorDefecto` | Honguitos y niveles de información del usuario de esta área |

## Permisos

Son dos ejes separados:

1. **A qué honguito entra cada persona.** Lo define su área.
2. **Qué puede consultar en "Pregúntale".** Lo compartido, lo de su área y lo que el superadmin abra con los interruptores. Lo demás sale restringido, con lo que sí se comparte y a quién pedir el detalle.

| Rol | Quién | Ve |
|---|---|---|
| Superadmin | El jefe | Todo, y decide permisos y conexiones |
| Superuser | Quien elija el jefe | Todos los honguitos y toda la información, sin cambiar permisos |
| Usuario | Los demás | El honguito de su área y lo compartido |

Una conexión es de toda la empresa (el Drive tiene las carpetas Ventas, Finanzas, Legal y Personas). Lo que cambia por honguito es qué toma de ella. El motor está en `src/framework/permisos.ts`, y la vista previa del paso extra usa el mismo motor.

## Diseño

- **Alined Labs Design System.** Tokens, componentes, espaciado, tipografía (Onest y JetBrains Mono) y movimiento, copiados en `src/ds/`. El único cambio es un parche de idioma en cuatro componentes (`src/ds/PATCHES.md`).
- **Marca Mycelium.** Entra solo por los tokens `--accent*`, que el DS reserva para eso: musgo como acento y teal para las señales (`src/styles/mycelium.css`, con los contrastes calculados). Los personajes son los oficiales del kit de prensa de Mycelium. Rompe dos reglas del DS a propósito: sin acento y sin ilustración.
- **Tema.** La empresa va en modo oscuro y el espacio personal en claro, como en las pantallas del PDF.
- **Diseño responsivo.** Primero para celular (390 px) y luego 640, 768, 1024 y 1280. En celular, el panel de demostración se pliega.
- **Menús desplegables.** El `Select` del DS usa el `<select>` personalizable (`appearance: base-select`), así que la lista abierta lleva el diseño del sistema (`src/styles/menus.css`). Sigue siendo un `<select>` nativo; en los navegadores sin soporte se ve el menú del sistema, con opciones legibles en ambos temas.
- **Lo que no tiene.** Ni tours guiados, ni checklists, ni puntos o insignias, ni resúmenes diarios no pedidos. El indicador de pasos solo dice dónde vas.

## Verificación

| Criterio | Cómo se comprueba |
|---|---|
| Recorrido completo en celular y escritorio | Capturas en `docs/capturas/` (390 px y 1440 px) |
| Cambiar de área sin tocar código | `npm run check:fichas`; selector de área en la demo |
| Tokens y componentes del DS, sin colores a mano | `npm run check:tokens` |
| Accesible | `scripts/axe-recorrido.js` corre axe-core (WCAG 2.0, 2.1 y 2.2 A/AA) en 22 vistas, con 0 violaciones en 390 px y 1440 px. Lighthouse Accesibilidad 100 en celular. Con teclado: orden de foco lógico, avance con Enter, foco al título de cada paso y contorno visible |
| Un caso de uso completo | El de Ventas, arriba |

## Estructura

```
src/
  fichas/            una ficha por área (ventas, finanzas, personal)
  data/              empresa y espacio personal de ejemplo, honguitos y perfiles
  framework/         tipos, registro de fichas, estado, permisos
  pasos/             los cinco pasos, el paso extra y el final
  ui/                panel de demo, indicador de pasos, panel del cerebro, comunes
  ds/                Alined Labs Design System (copia)
  styles/            capa de marca Mycelium y estilos del onboarding
  copy.ts            textos del recorrido (traducir = duplicar este archivo y las fichas)
scripts/             validate-fichas, check-tokens, axe-recorrido
```

## Pendiente

- El texto del reto no estaba entre los adjuntos. Los tres casos de uso son la propuesta aprobada mientras tanto.
- Falta definir la fecha de entrega y si el repositorio va a GitHub (público o privado).
