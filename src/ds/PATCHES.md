# Cambios sobre Alined Labs Design System

Copia de `tokens/`, `fonts/`, `components/` y `styles.css` del design system. Los tokens no cambian.

## Etiquetas en español

Cuatro componentes tenían textos fijos en inglés. Ahora aceptan la etiqueta como prop, con el mismo valor por defecto:

| Componente | Prop nueva | Por defecto |
|---|---|---|
| `Dialog` | `closeLabel` | `Close` |
| `Toast` | `dismissLabel` | `Dismiss` |
| `Input`, `Select` | `optionalLabel` | `Optional` |

## Opciones de los menús desplegables en modo oscuro

`components/classes.css` tenía `.al-control select option{color:var(--ink)}`: el texto de las opciones quedaba siempre negro. Como el tema oscuro declara `color-scheme: dark`, el navegador dibuja la lista con fondo oscuro, y las opciones salían negro sobre negro. Ahora usan tokens semánticos y siguen el tema:

```css
.al-control select option{color:var(--text-body);background-color:var(--surface-raised)}
```

Conviene llevar este arreglo al design system original.

## Íconos

`Icon` sigue leyendo `window.lucide`. El onboarding lo llena en `src/icons.ts` con solo los íconos que usa, en vez de cargar Lucide desde unpkg.
