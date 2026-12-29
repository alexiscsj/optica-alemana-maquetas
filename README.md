# Maquetas Óptica Alemana

Tres propuestas de diseño para la tienda en línea de Óptica Alemana: **Bosque**, **Vitrina** y **Horizonte**. Son maquetas interactivas con lentes, precios y profesionales de ejemplo. No guardan ni envían datos.

## Ver las maquetas

El sitio compilado está en `docs/`. Debe servirse por HTTPS o `localhost`: no funciona al abrir el archivo directamente, y la cámara exige una conexión segura.

```bash
npm install
npm run dev
```

Cada propuesta tiene su enlace: `#bosque`, `#vitrina` y `#horizonte`.

## Agregar un lente al catálogo

El conversor trabaja en tu computador con las fotos del producto. No usa IA ni internet.

1. Crea una carpeta en `catalogo/` con el identificador del modelo, por ejemplo `catalogo/lacoste-negro/`. Solo minúsculas, números y guiones.
2. Pon tres fotos con fondo blanco: `frente.jpg`, `angulo.jpg` (tres cuartos) y `lado.jpg` (patilla hacia la derecha).
3. Copia `ficha.json` de otro modelo y cambia los datos:

```json
{
  "nombre": "Lacoste negro",
  "tipo": "Óptico",
  "descripcion": "Acetato negro con detalle metálico en la varilla",
  "precio": 89990,
  "forma": "Cuadrado",
  "ancho_mm": 140
}
```

4. Ejecuta `npm run lente`. Convierte todas las carpetas nuevas o modificadas de una vez.
5. Ejecuta `npm run build` y sube los cambios.

Opcionales, para la sección Características: `genero`, `material`, `bisagra_flex` (`true`) y `max_dioptrias`. Si falta un dato, no se muestra.

`tipo` puede ser `Óptico` o `Sol`. `forma` puede ser `Rectangular`, `Cuadrado`, `Redondo`, `Aviador`, `Ojo de gato`, `Hexagonal` o `Deportivo`; define los modelos similares y los tipos de rostro sugeridos.

El conversor crea `src/modelos/<id>.json` (recortes y ficha) y `public/vt/<id>.json` (modelo 3D). El sitio los toma solos.

### Varios lentes a la vez, por SKU

1. Pon todas las fotos en `catalogo/_fotos/`, con el SKU y el número de vista: `1267237-1.jpg` frente, `1267237-2.jpg` ángulo, `1267237-3.jpg` lado. Puede haber más texto después del número, como `1267237-1_foto.jpg`.
2. Completa una fila por SKU en `catalogo/lista.csv`. Se puede editar en Excel; las columnas van separadas por punto y coma. Si Excel quita ceros iniciales, da formato de texto a la columna `sku`.
3. Ejecuta `npm run lente`. El conversor reconoce cada SKU, crea su carpeta y lo convierte. Si el SKU ya existe, solo actualiza sus fotos.

La vista `#administrador` muestra cómo se reconocería un SKU en el panel de la tienda. Es un ejemplo: no pide clave ni guarda cambios.

**Límites:** necesita ver los dos cristales claros o transparentes y el marco cerrado. No sirve para cristales de sol oscuros, marcos al aire ni marcos blancos o transparentes. En los metálicos finos el 3D queda aproximado. La cara trasera, las plaquetas y los logos no se modelan.

## Gotas, soluciones y accesorios

Están en `src/cuidado.json`: nombre, tipo (`Gotas`, `Soluciones` o `Accesorios`), contenido, precio y si está agotado. Los 40 primeros usan los nombres y precios publicados en la tienda el 29 de diciembre de 2026. Los accesorios y los SKU son ejemplos. Los dibujos son neutros: en la tienda real van las fotos.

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
| `src/Detalle.tsx` | Qué incluye cada lente y sus características |
| `src/Admin.tsx` | Administrador de ejemplo, con búsqueda por SKU |
| `src/cristal.tsx` | Opciones de cristal, precios de ejemplo (`PRECIO`) y cotización de la receta |
| `src/agenda.ts` | Sucursales, servicios, profesionales y horarios de ejemplo |
| `src/rostro.tsx` | Marcos sugeridos por tipo de rostro |
| `src/Probador.tsx` | Ventana del probador en línea |
| `catalogo/` | Fotos y ficha de cada lente agregado |
| `herramientas/agregar-lente.mjs` | Conversor de fotos a recorte y modelo 3D |
| `src/modelos/` | Lentes convertidos |
| `probador/` | Motor 3D del probador. Tras cambiarlo: `npm run probador` |
| `public/vt/` | Modelos 3D, seguimiento facial y motor compilado |
| `docs/` | Sitio compilado |

## Componentes de terceros

- [MediaPipe Tasks Vision](https://www.npmjs.com/package/@mediapipe/tasks-vision) 0.10.21, licencia Apache 2.0
- [three.js](https://threejs.org), licencia MIT
- [sharp](https://sharp.pixelplumbing.com), licencia Apache 2.0
- [React](https://react.dev), licencia MIT, y [Lucide](https://lucide.dev), licencia ISC
- Tipografías de [Fontsource](https://fontsource.org), licencia SIL OFL 1.1

El nombre y la marca Óptica Alemana pertenecen a su titular.
