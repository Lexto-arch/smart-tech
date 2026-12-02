# Bitácora de desarrollo — SMART TECH STORE

## Estado actual

**Fase:** primera versión frontend implementada y validada en navegador; pendiente completar datos comerciales y revisión final con el cliente.  
**Última actualización:** 2026-12-02.

## Lo que ya quedó hecho

- Se creó un sitio estático modular, sin dependencias ni backend, según `requeriments,md`.
- Se implementaron inicio, catálogo con búsqueda/filtros/orden, ficha dinámica por producto, nosotros, contacto y 404.
- Se añadieron diseño responsive, navegación móvil, estados de enfoque, respeto por movimiento reducido y metadatos básicos.
- Las fichas generan canonical/meta dinámicos y datos Schema.org `Product` solo cuando hay descripción, precio y disponibilidad confirmados.
- Se enlazaron fotos disponibles y se prepararon 13 fichas basadas en los nombres/modelos que se alcanzan a identificar. Los casos dudosos permanecen marcados por confirmar.
- Se implementó el carrito en `localStorage`, cantidades, retiro, subtotal/total en centavos y preparación del mensaje para WhatsApp. No anuncia pedido confirmado.
- Los productos que no estén confirmados como agotados se pueden agregar como solicitud de cotización; los precios pendientes se muestran como «Precio por confirmar» y no se usan para totalizar. Los agotados no se agregan.
- Se añadieron instrucciones de edición editorial y datos en `README.md`.
- Se configuró el número comercial de WhatsApp compartido por el cliente y el enlace de contacto muestra ese número.
- Se habilitó agregar al carrito los productos que no estén confirmados como agotados aunque falte el precio. Las fichas pendientes de precio no suman importes ficticios y el pedido se envía como consulta de cotización.
- El botón de compra ahora prepara la lista y la cantidad en WhatsApp con el número comercial configurado. Como los precios siguen pendientes, el mensaje indica «precio por confirmar»; WhatsApp requiere que el cliente revise y pulse Enviar.
- Con precios simulados solo durante la prueba, se verificó que 2 unidades a $123.45 totalizan $246.90 y que la lista, subtotal y total se codifican correctamente para WhatsApp. La prueba no cambió precios reales.
- Se probó desde el navegador «Ver catálogo completo» (abre 13 productos), ficha de producto, regreso a inicio, menú móvil, carrito de cotización y número/enlaces de contacto.
- Se auditaron destinos internos en las páginas públicas; inicio, productos, nosotros y contacto responden correctamente.
- Se verificó en navegador la carga de las cinco páginas públicas sin errores JavaScript y la carga correcta de las 13 imágenes del catálogo.
- Se probaron búsqueda (mayúsculas/minúsculas), filtro por categoría, orden alfabético, restablecer filtros y navegación a una ficha.
- Se probó el carrito con un producto temporal de precio/disponibilidad confirmados: cantidad, total en centavos, persistencia y mensaje de WhatsApp con caracteres especiales correctamente codificados. El dato de prueba no quedó guardado en el catálogo.
- Se verificó el canonical dinámico y la salida Schema.org `Product` con un producto temporal confirmado; las fichas sin datos confirmados omiten la oferta estructurada.
- Se comprobó que las páginas no desbordan horizontalmente en 320, 375, 430, 768, 1366 y 1920 px, usando el navegador integrado.

## Datos pendientes del cliente

1. Precios oficiales y disponibilidad de los productos.
2. Descripción redactada y especificaciones verificadas para cada producto.
3. Confirmación del modelo exacto de Xiaomi Leica y Redmi Note. Confirmar también variantes/capacidad de los modelos si se mostrarán.
4. Redes sociales, dirección, horario y logotipo oficial.
5. Dominio de publicación para reemplazar `TU-DOMINIO` en sitemap/robots.

## Punto exacto para continuar

Empezar por `data/products.json`: confirmar nombres y llenar `description`, `descriptionStatus`, `priceCents`, `available` y `specifications`, siguiendo «Cómo completar descripciones de productos» en `README.md`. El número comercial ya está en `js/config.js`; revisar que sea el correcto antes de publicar. Incorporar el resto de datos de contacto y probar la navegación/carrito en `http://localhost:8000`.

## Validación pendiente antes de publicar

- Probar en Chrome, Edge, Firefox y Safari reales; la comprobación responsive anterior se ejecutó en el navegador integrado, no en todos esos navegadores.
- Cuando existan los precios y disponibilidad reales, repetir el flujo del carrito y confirmar los cálculos con valores aprobados por la tienda.
- Confirmar todas las rutas de imágenes y reemplazar las fotos si el cliente prefiere recursos optimizados; las fotos originales aún no están convertidas a WebP/AVIF.
- Incorporar el dominio y probar SEO, sitemap, robots, HTTPS, encabezados de seguridad y Lighthouse en el hosting real.
- La web no está desplegada. No se afirma que Lighthouse, auditoría de seguridad del hosting ni pruebas cross-browser se hayan ejecutado todavía.
