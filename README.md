# VALKOR DISTRITO — Masterplan Residencial & Corporativo 3D

Experiencia web inmobiliaria interactiva construida con **React**, **Vite** y **Three.js** para la presentación comercial de un complejo residencial y corporativo de 10 torres (de 5 a 29 pisos).

## Características principales

- **Masterplan 3D interactivo:** entorno urbano realista con áreas verdes, avenidas perimetrales, explanada de travertino, espejo de agua con puentes peatonales de madera, arborización y domo de cielo dinámico.
- **Modos de visualización y luz:** alternancia instantánea entre **Modo Claro editorial** y **Modo Oscuro corporativo**, además de iluminación **Día**, **Atardecer** y **Noche**, vistas **Masterplan**, **Vista Lineal** y **Torre 360°**.
- **Capas comerciales en 3D:** **Vista Realista** (travertino, concreto y vidrio físico reflectivo), **Zonificación** (paleta por línea residencial con aislamiento/ghosting) y **Disponibilidad**.
- **Exploración piso por piso:** clic directo sobre cualquier nivel en la fachada 3D o desde la barra vertical `PISOS` con enfoque automático de cámara y franja iluminada sobre el nivel seleccionado.
- **Estudio de distribución interior:**
  - **Maqueta 3D Interior (*Dollhouse*):** corte arquitectónico rotatorio de la planta completa con 4 departamentos (A, B, C, D) o Penthouses, acabados de madera/porcelanato, mobiliario 3D y marco perimetral por unidad.
  - **Plano 2D con Medidas:** lámina arquitectónica interactiva a escala (`12.59 m × 23.10 m`) adaptada a modo claro y modo oscuro, con desglose de áreas en `m²` y cotizador directo.

## Ejecución local

```bash
npm install
npm run dev
```

## Build de producción

```bash
npm run build
npm run preview
```

## Stack tecnológico

- React 19 + Vite 6
- Three.js (`GLTFLoader`, `OrbitControls`, `RoomEnvironment`, `MeshPhysicalMaterial`)
- Lucide React
