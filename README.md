# SMART TECH STORE

Sitio estático para presentar el catálogo de SMART TECH STORE en El Salvador. No requiere backend ni dependencias. El carrito usa `localStorage` y prepara los pedidos mediante WhatsApp Click to Chat.

## Ejecutar en local

El catálogo JSON se carga con `fetch`, así que abre el proyecto mediante un servidor HTTP local (no directamente con `file://`).

- En VS Code, abre la carpeta con una extensión de servidor estático, como Live Server.
- O desde la carpeta del proyecto ejecuta `python -m http.server 8000` y visita `http://localhost:8000`.

## Antes de publicar

1. Revisa los productos en `data/products.json`. Los campos vacíos y valores `null` son datos pendientes, no precios ni disponibilidad confirmados.
2. Escribe y revisa las descripciones siguiendo la guía «Cómo completar descripciones» más abajo.
3. Confirma los nombres/modelos marcados como por confirmar y corrige los precios en centavos enteros.
4. Verifica que `whatsappNumber` en `js/config.js` sea el número comercial correcto, con código de país y solo dígitos. El número compartido por la tienda ya quedó configurado.
5. Agrega redes sociales, ubicación, horarios y el logotipo oficial cuando la tienda proporcione esos datos.
6. Cambia `https://TU-DOMINIO` en `robots.txt` y `sitemap.xml` por el dominio HTTPS real.
7. Prueba catálogo, búsqueda, filtros, carrito y enlace final de WhatsApp en móvil y escritorio. Verifica Lighthouse y encabezados HTTPS en el hosting.

Un producto que no esté marcado como agotado se puede agregar al carrito como una solicitud de cotización, incluso si su precio o disponibilidad todavía están pendientes. En esos casos el carrito muestra «Precio por confirmar» y el mensaje de WhatsApp no inventa un total. Solo se puede comprar con total calculado cuando todos los precios estén confirmados. Un producto con `available: false` no se agrega.

## Cómo completar descripciones de productos

El catálogo se mantiene en `data/products.json`; cada elemento es una ficha independiente. Edita el producto existente y conserva su `id` y `slug` para no romper referencias ni carritos guardados.

- **`description`**: reemplaza `""` por texto original en español. Recomendación: 2–4 frases, ~35–70 palabras. Indica qué producto es, qué uso o beneficio comprobable ofrece y a quién puede servir. Es una descripción visible en tarjetas y en la ficha.
- **`descriptionStatus`**: reemplaza `"Pendiente de redacción manual"` por `"Revisada"` cuando el texto haya sido validado. Este campo sirve como control editorial; no se muestra en el sitio.
- **`specifications`**: agrega únicamente características verificadas por la tienda o empaque, como almacenamiento, memoria, color, conectividad o contenido de caja. Usa una lista de textos. Déjala vacía si no hay datos confirmados.
- **`imageAlt`** (opcional): añade una descripción visual breve y precisa, sin repetir palabras clave. Si falta, el nombre del producto se usa como texto alternativo.
- **`priceCents`**: escribe el precio oficial en centavos enteros (por ejemplo, `$349.99` se guarda como `34999`). Usa `null` mientras no esté confirmado.
- **`available`**: usa `true` para disponible, `false` para agotado o `null` para pendiente de confirmación.

### Plantilla de redacción

1. **Identificación:** marca, modelo y variante exacta (capacidad/color cuando aplique).
2. **Uso/beneficio:** qué experiencia o necesidad atiende, sin superlativos no verificables.
3. **Datos confirmados:** solo características corroboradas; evita inferir especificaciones a partir de una foto.
4. **Cierre útil:** invita a consultar disponibilidad, colores o detalles pendientes.

No publiques frases genéricas como si fueran especificaciones. No afirmes garantía, estado, accesorios incluidos, compatibilidad, precio promocional ni inventario a menos que la tienda los confirme. Si una foto no permite identificar la variante, deja el nombre marcado como pendiente y solicita confirmación antes de publicarlo.

Ejemplo orientativo (no copiar como dato de un producto real): «[Marca y modelo confirmado] para quienes buscan [uso]. Destaca por [beneficio respaldado por una característica confirmada]. Consulta por colores, disponibilidad y contenido de caja.»

## Campos del catálogo

Cada producto incluye `id`, `name`, `slug`, `description`, `descriptionStatus`, `priceCents`, `category`, `image`, `available`, `featured` y `specifications`. Los importes se calculan y persisten en centavos enteros. El catálogo valida identificadores y tipos al cargarse; el precio del carrito se vuelve a leer del catálogo, nunca del dato guardado en el navegador. Las fichas actualizan título, descripción y canonical; el Schema.org `Product` se genera únicamente cuando hay descripción, precio y disponibilidad confirmados.

## Estructura

- `index.html`, `productos.html`, `nosotros.html`, `contacto.html`: páginas públicas.
- `404.html`: página para configurar como error 404 en el hosting.
- `data/products.json`: catálogo editable.
- `js/config.js`: identidad, ruta del catálogo, clave de carrito y número de WhatsApp.
- `js/store.js`: render, filtros, persistencia y preparación del mensaje de WhatsApp.
- `css/styles.css`: identidad visual y estilos responsivos.
- `assets/icons/`: favicon e imagen de reserva.
- `robots.txt`, `sitemap.xml`: SEO técnico; actualizar el dominio antes de publicar.
- `BITACORA.md`: registro del avance y próximo punto de continuación.

## Hosting y seguridad

Publica únicamente los archivos del sitio en una plataforma estática y fuerza HTTPS desde el hosting. Configura en la plataforma encabezados HTTP como Content-Security-Policy, X-Content-Type-Options, Referrer-Policy y protección contra framing. Ajusta la política CSP a los recursos realmente usados y pruébala en el entorno de despliegue. El número de WhatsApp es información pública de contacto, no un secreto.
