# NODO21 — tienda-closet (vista previa)

Ropa de hombre con tema Bitcoin + IA, hecha en El Salvador.

Este repositorio contiene la **vista previa** del sitio de NODO21: un perchero con las 13 prendas del lote 01 colgadas de perfil en un riel cromado. Al hacer clic, la prenda sale del riel, gira a vista frontal y muestra su ficha (nombre, precio en USD, tallas S–XL y forma de pago).

> **Solo vista previa.** No hay checkout, pagos reales ni recolección de datos. Los precios son provisionales. El sitio lleva `noindex` hasta el lanzamiento.

## Estructura

```
index.html        página única
styles.css        estilos (riel, ficha, franja animada, móvil)
app.js            catálogo del lote 01 e interacciones
assets/           wordmark, badge y marcas de pecho (SVG)
fonts/            Syne, Source Sans 3, IBM Plex Mono (OFL)
products/side/    prendas de perfil para el riel (WebP)
products/hanging/ prendas en vista frontal para la ficha (WebP)
robots.txt        bloquea la indexación
```

## Ver en local

Abre `index.html` en el navegador, o sirve la carpeta:

```
python3 -m http.server 8000
```

## Publicación

GitHub Pages desde la rama `main`, carpeta raíz. El dominio planeado (nodo21wear.com) todavía no está configurado.
