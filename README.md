# Gift Wrap Calculator

A small web app that computes required gift wrap paper and ribbon based on custom formulas and shows a clean UI similar in spirit to https://gavepapir.vercel.app/.

Built with:
- Vite
- TypeScript
- Vanilla DOM + CSS (no framework)

## Formulas

Dimensions:
- `a` — length of the box (cm)
- `b` — width of the box (cm)
- `c` — height of the box (cm)

### Wrap paper sides

```py
def sides3(a, b, c):
    return (1.5*a + c), (2*a + b*9/4)
```

Translated to TypeScript:

```ts
function sides3(a: number, b: number, c: number): { sideShort: number; sideLong: number } {
  const sideShort = 1.5 * a + c
  const sideLong = 2 * a + (b * 9) / 4
  return { sideShort, sideLong }
}
```

### Ribbon length (initial version)

```py
def ribbon(a, b, c):
    pack = (6*a + 4*b + 2*c)
    return pack + pack/2
```

TypeScript:

```ts
function ribbon(a: number, b: number, c: number): number {
  const pack = 6 * a + 4 * b + 2 * c
  return pack + pack / 2
}
```

## UI behaviour

- User enters `a`, `b`, `c` in centimetres.
- App shows:
  - Wrap paper size: `sideShort × sideLong` (cm).
  - Ribbon length: `ribbon(a, b, c)` (cm).

## 3D preview (future)

The right-hand panel in the UI reserves space for a future 3D preview:
- Likely implementation: Three.js (or react-three-fiber if React is introduced later).
- The same `a`, `b`, `c` values will drive a 3D box with overlayed wrap paper lines and ribbon path.

## Development

```bash
npm install
npm run dev
```

Then open the printed local URL in a browser.