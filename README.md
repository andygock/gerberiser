# Gerberiser

Gerberiser is a desktop-only Vite React TypeScript single page app for generating a single solder stencil footprint and exporting it as an RS-274X Gerber region file.

## Package selection

The project pins package versions rather than using ranges. The selected versions were current as of 2026-05-26 while respecting a 7-day minimum release age policy:

- React 19.2.6
- React DOM 19.2.6
- Vite 8.0.13, because 8.0.14 was too new for a 7-day policy at the time of generation
- TypeScript 6.0.3
- @vitejs/plugin-react 6.0.2
- @types/react 19.2.14, because 19.2.15 was too new for a 7-day policy at the time of generation

The `.npmrc` file includes:

```ini
minimum-release-age=10080
engine-strict=true
save-exact=true
```

## Install and run

```sh
pnpm install
pnpm dev
```

## Build

```sh
pnpm build
pnpm preview
```

## Adding a new pattern

1. Create a new file in `src/patterns/`.
2. Export a `PatternDefinition`.
3. Define its controls in the pattern file.
4. Implement `generate(values)` to return one or more polygons in millimetres.
5. Add the pattern to `src/patterns/index.ts`.

## Gerber output notes

- Output uses RS-274X format with millimetre units.
- Apertures are emitted as filled regions via `G36*` and `G37*`.
- Coordinates use 4.6 absolute formatting.
- Curves are approximated as polygon regions for portability.
- Always validate output in a CAM/Gerber viewer and with the stencil supplier before production.
