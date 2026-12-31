# Linna Repostería — sitio web estático

Sitio elaborado para Linna Repostería (Mazatlán, Sinaloa). No requiere servidor de aplicaciones, instalación ni dependencias externas. Las fuentes y fotografías están incluidas.

## Verlo en tu computadora

1. Extrae el ZIP completo.
2. Abre `index.html` en Edge, Chrome, Firefox o Safari.
3. Prueba los filtros del menú y la selección de productos.

## Archivos principales

- `index.html`: estructura, textos, secciones y enlaces.
- `estilos.css`: colores, diseño adaptable a móviles y tipografía.
- `script.js`: catálogo, filtros, cantidades y mensaje de WhatsApp.
- `assets/fotos/`: fotografías proporcionadas por Linna.
- `assets/fuentes/`: tipografías Bodoni Moda y DM Sans, con sus licencias OFL.

## Actualizar el sitio

- Cambiar precios y productos: edita el arreglo `CATALOGO` al inicio de `script.js`. El menú y el subtotal se actualizarán. Si cambias nombres, fotografías de destacados o el producto de portada, ajusta asimismo el HTML y el mensaje de respaldo `noscript`.
- Cambiar datos de contacto: sustituye el número internacional y los enlaces en `index.html` y la constante `WHATSAPP` de `script.js`. El número actual es 52 669 254 9565. Instagram: @linna_reposteria.
- Agregar fotos: colócalas en `assets/fotos/` y usa sus rutas relativas en el HTML.
- Cambiar colores: edita las variables de `:root` en `estilos.css`.
- Conserva la estructura de carpetas y los nombres de archivo al subirlos.

## Guardar el código en GitHub y publicar

1. Crea un repositorio para el código (por ejemplo, `linna-reposteria`).
2. En la pestaña Code, elige Add file → Upload files.
3. Arrastra el contenido extraído del ZIP, manteniendo la carpeta assets y los tres archivos principales en la raíz del repositorio. Guarda los cambios (Commit changes).
4. Para publicar un sitio comercial, elige un alojamiento que permita expresamente ese uso y que sirva archivos estáticos; el código puede seguir almacenado en GitHub. Revisa los términos y requisitos del proveedor. GitHub Pages tiene restricciones sobre negocios en línea y sitios dirigidos a facilitar transacciones comerciales (https://docs.github.com/es/pages/getting-started-with-github-pages/github-pages-limits).

## Antes de publicar

- Comprueba con Linna que los precios y la correspondencia de las fotografías con los productos sean correctos.
- Verifica que el enlace de WhatsApp y el de Instagram abran las cuentas correctas.
- Confirma con Linna cómo se coordinan las fechas y la entrega.
- No se ofrecen pagos en línea; el mensaje es solo una consulta de disponibilidad y el subtotal no incluye una entrega acordada.
- Los datos de la selección se guardan localmente en el navegador (cuando está permitido). No se envía nada hasta que el cliente elige WhatsApp y envía personalmente el mensaje.
- No se utilizaron imágenes con rostros de menores ni vídeos adjuntos; no se utilizaron fotos de terceros ni imágenes generadas de productos faltantes.
