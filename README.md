# Maquetas Óptica Alemana

Tres propuestas de diseño para la tienda en línea de Óptica Alemana: **Bosque**, **Vitrina** y **Horizonte**. Son maquetas interactivas con lentes, precios y profesionales de ejemplo. No guardan ni envían datos.

## Ver las maquetas

El sitio compilado está en `docs/`. Debe servirse por HTTPS o `localhost`: no funciona al abrir el archivo directamente, y la cámara exige una conexión segura.

```bash
npm install
npm run dev
```

Cada propuesta tiene su enlace: `#bosque`, `#vitrina` y `#horizonte`.

## Publicar

```bash
npm run build
```

Sube el contenido de `docs/` a un hosting con HTTPS, o activa GitHub Pages con la rama `main` y la carpeta `/docs`. Un sitio de Pages puede quedar público aunque el repositorio sea privado.

## Estructura

| Ruta | Contenido |
| --- | --- |
| `src/App.tsx` | Las tres propuestas |
| `src/ui.tsx` | Catálogo, receta, reserva, especialistas, despacho y sucursales |
| `src/cristal.tsx` | Opciones de cristal de la receta |
| `src/agenda.ts` | Sucursales, servicios, profesionales y horarios de ejemplo |
| `src/rostro.tsx` | Marcos sugeridos por tipo de rostro |
| `src/Probador.tsx` | Ventana del probador en línea |
| `probador/` | Motor 3D del probador. Tras cambiarlo: `npm run probador` |
| `public/vt/` | Modelos 3D, seguimiento facial y motor compilado |
| `docs/` | Sitio compilado |

## Componentes de terceros

- [MediaPipe Tasks Vision](https://www.npmjs.com/package/@mediapipe/tasks-vision) 0.10.21, licencia Apache 2.0
- [three.js](https://threejs.org), licencia MIT
- [React](https://react.dev), licencia MIT, y [Lucide](https://lucide.dev), licencia ISC
- Tipografías de [Fontsource](https://fontsource.org), licencia SIL OFL 1.1

El nombre y la marca Óptica Alemana pertenecen a su titular.
