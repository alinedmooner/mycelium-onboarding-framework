# Cambios sobre Alined Labs Design System

Copia de `tokens/`, `fonts/`, `components/` y `styles.css` del design system. Los tokens y las clases no cambian.

## Etiquetas en español

Cuatro componentes tenían textos fijos en inglés. Ahora aceptan la etiqueta como prop, con el mismo valor por defecto:

| Componente | Prop nueva | Por defecto |
|---|---|---|
| `Dialog` | `closeLabel` | `Close` |
| `Toast` | `dismissLabel` | `Dismiss` |
| `Input`, `Select` | `optionalLabel` | `Optional` |

## Íconos

`Icon` sigue leyendo `window.lucide`. El onboarding lo llena en `src/icons.ts` con solo los íconos que usa, en vez de cargar Lucide desde unpkg.
