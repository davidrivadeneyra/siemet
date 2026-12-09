# Decisiones del proyecto web SIEMET

## Objetivo

Crear una web corporativa para SIEMET completamente personalizada. La primera versión se desarrollará con HTML semántico, CSS y JavaScript vanilla. Posteriormente se transformará en una solución propia para WordPress.

## Actualización de alcance para la web del cliente — 30 de octubre de 2026

- La web del cliente conservará **WoodMart** como tema. No se desarrollará ni entregará un tema SIEMET para reemplazarlo.
- WordPress local, incluido su tema SIEMET, sirve como entorno de trabajo y referencia para los componentes que se seleccionen.
- La entrega al cliente será mediante plugins que incorporen únicamente las partes solicitadas, inicialmente los hero sections en las distintas ubicaciones de su web y el navbar.
- El alcance de trabajo actual es únicamente el navbar y su integración con WoodMart.
- Esta actualización prevalece sobre las decisiones anteriores de este documento que planteen entregar un tema propio o excluir temas de terceros en la instalación del cliente.

## Decisiones generales

- No se utilizarán constructores visuales como Elementor.
- No se partirá de un tema existente ni de una plantilla comercial.
- El diseño, los componentes y el código serán desarrollados a medida.
- La primera etapa será un frontend estático en HTML, CSS y JavaScript vanilla.
- El frontend se estructurará desde el inicio para facilitar su posterior integración con WordPress.
- Se evitarán dependencias innecesarias y frameworks de frontend.
- Las páginas compartirán componentes, estilos y comportamientos reutilizables.
- Todos los íconos de interfaz utilizarán Lucide Icons. No se dibujarán íconos personalizados ni se mezclarán otras bibliotecas, salvo una excepción aprobada explícitamente.
- La tipografía se utilizará siempre en estilo normal; no se usarán cursivas en ningún componente o contenido.
- Todo cambio de tamaños, colores o configuración tipográfica deberá actualizarse también en `design-system.html`, dentro de Fundamentos y componentes.
- Se podrán incorporar View Transitions como mejora progresiva entre páginas.

## Ancho de contenido

- Actualización para los componentes WordPress y cliente: el contenedor exterior del hero y el navbar tienen un ancho máximo de **1320px**. Esta medida prevalece para ambos sobre el valor anterior de 1280px. El fondo del hero mantiene el ancho completo y su columna de texto conserva sus límites de lectura.

- Los contenedores de contenido y el navbar tienen un ancho máximo de 1280px y se centran horizontalmente.
- Los fondos de sección siguen ocupando todo el ancho; se conservan los márgenes responsive en pantallas menores.

## Páginas principales

- Home
- Nosotros
- Soluciones
- Productos
- Recursos
- Proyectos
- Blog
- Contacto

## Posición de los hero de páginas interiores

- La página `/nosotros` es la referencia de composición para los hero de las páginas interiores.
- El bloque de contenido se posiciona en la zona superior izquierda del hero, nunca alineado al borde inferior.
- En desktop y tablet se utiliza un padding de `128px` en el eje vertical para heroes interiores.
- En desktop, todos los heroes de WordPress centran el contenido en un ancho máximo de 1320 px que incluye 16 px de padding por lado. El padding por lado es de 24 px hasta 1024 px y de 16 px hasta 767.84 px. El fondo del hero ocupa todo el ancho.
- En mobile, el inicio vertical del contenido se calcula sumando la altura del header y una separación de `40px`.
- Los hero no muestran líneas diagonales laterales.
- Dentro del bloque, el breadcrumb aparece primero y el título inmediatamente debajo, con una separación de `24px`.
- Cuando el hero incluye descripción o CTA, ambos se colocan debajo del título dentro de `.page-hero__main`; esta ampliación no cambia la alineación superior del bloque.
- Las páginas de Blog y los posts deben respetar esta misma posición, aunque adapten el ancho del contenido a la longitud del título.

## Soluciones

Cada solución tendrá una página individual. El contenido inicial contempla:

1. Protección contra Descargas Atmosféricas
2. Postes Metálicos
3. Torres Ventadas
4. Torres Auto Soportadas
5. Ingeniería y Diseño

En WordPress, el cliente deberá poder crear, editar, ordenar y publicar nuevas soluciones sin modificar código.

## Productos

### Acero estructural

#### Postes

1. Postes cónicos hexagonales
2. Postes cónicos octogonales
3. Postes cónicos circulares
4. Postes cónicos cuadrados
5. Postes redondos rectos
6. Postes cuadrados rectos
7. Postes monopolos
8. Postes publicitarios

#### Torres

1. Torre autosoportada cuadrada
2. Torre autosoportada triangular
3. Torre ventada
4. Torre abatible

### Protección atmosférica

#### Pararrayos y contador de descargas

1. PDC30
2. PDC60
3. Franklin tetrapuntal
4. Franklin pentapuntal
5. Punta Franklin
6. Contador Digital

Cada producto tendrá su propia página. En WordPress se podrán crear nuevas familias, categorías y productos.

## Recursos

Los recursos serán elementos descargables administrables.

### Catálogos

- Catálogo de Postes Metálicos SIEMET
- Catálogo de Torres Autosoportadas SIEMET
- Protección Atmosférica SIEMET

### Fichas técnicas

- Poste Cónico Octogonal
- Pararrayos y puntas captadoras

### Guías

- Catálogo de torres Ventadas SIEMET

### Manuales

- Manual de Puesta a Tierra

### Documentación

- Datos requeridos para cotizar

En WordPress, el cliente podrá crear nuevas categorías de recursos, cargar archivos mediante la Biblioteca de Medios y reemplazar los documentos existentes.

## Proyectos

Los proyectos se mostrarán mediante tarjetas y cada registro podrá contener sector, cliente, alcance, descripción, imágenes, video y demás información relacionada.

### Agua y saneamiento

- Torres ventadas y autosoportadas
  - Cliente: SEDAPAL
  - Alcance: Diseño, fabricación e instalación

### Infraestructura portuaria

- Torre móvil
  - Cliente: Terminal Portuario de Paracas
  - Alcance: Diseño, fabricación e instalación

### Energías renovables

- Torres ventadas de 120 metros
  - Cliente: Barlovento Applus
  - Alcance: Diseño y fabricación

### Minería

- Sistema de protección contra rayos para operación minera
  - Cliente: Antamina
  - Alcance: Instalación
- Postes metálicos para sistemas de pararrayos
  - Cliente: Minera Las Bambas
  - Alcance: Diseño y fabricación

### Iluminación e infraestructura

- Postes poligonales para sistemas de protección
  - Cliente: SERTEPEC
  - Alcance: Diseño y fabricación

En WordPress, el cliente podrá crear nuevos proyectos y sectores. Los listados y las tarjetas se generarán dinámicamente.

## Criterios para la futura integración con WordPress

- Se desarrollará una solución personalizada, sin depender de temas de terceros.
- Soluciones, productos, recursos y proyectos serán colecciones de contenido dinámico.
- Cada texto o sección autorizada será editable desde WordPress.
- Las imágenes, videos y archivos podrán reemplazarse usando la Biblioteca de Medios.
- El cliente podrá crear nuevos elementos sin alterar plantillas ni código.
- Las plantillas mantendrán la consistencia visual y responsive del sitio.
- Los componentes del prototipo vanilla servirán como base para las plantillas dinámicas.
- La estructura de URLs se preparará para enlaces permanentes legibles.

### Contenido administrable del Home

Al convertir el frontend en un tema de WordPress, el cliente podrá editar desde el CMS el contenido de las siguientes secciones del Home, sin modificar las plantillas ni el código:

- **Hero:** imagen o video, título, subtítulo, descripción, texto del botón y enlace del botón.
- **Quiénes somos:** descripción y una lista administrable de elementos, cada uno con título, descripción e imagen.
- **Proceso:** título, descripción e imagen de cada paso.
- **Industrias:** título e imagen de cada industria.
- **Clientes:** logotipo y nombre de cada cliente.
- **Preguntas frecuentes:** pregunta y respuesta de cada elemento.

La estructura visual, los componentes, el comportamiento responsive y las animaciones permanecerán definidos en el tema. WordPress administrará únicamente el contenido y el orden de los elementos correspondientes.

## Slideshow del Home

- Las cifras de Paper se muestran al pie de todos los slides: + 480 proyectos realizados, + 1,400 estructuras fabricadas y 10 años de trayectoria desde 2016.
- El bloque completo de flechas, contador y temporizador se oculta por defecto. Se activa globalmente en Hero del Home → Control general. La reproducción automática continúa sin controles visibles.

## View Transitions

- Las transiciones se desarrollarán inicialmente en la versión vanilla.
- Deberán conservarse en el sitio final de WordPress.
- Se aplicarán como mejora progresiva: la navegación seguirá funcionando en navegadores sin soporte.
- Las transiciones entre páginas se limitarán a navegación dentro del mismo dominio.
- Se respetará la preferencia `prefers-reduced-motion`.
- No será necesario convertir el sitio en una SPA para disponer de transiciones entre documentos compatibles.
- En WordPress, el título mostrado por la transición no deberá inferirse únicamente desde el `pathname`, porque la configuración de enlaces permanentes puede generar URLs con parámetros como `?post_type=proyecto` o `?proyecto=slug`.
- Los enlaces generados por las plantillas dinámicas deberán declarar explícitamente el título de destino mediante `data-transition-title`. El script conservará además una resolución de respaldo basada en los parámetros de WordPress y, cuando corresponda, en el título visible de la tarjeta.
- Se recomendarán enlaces permanentes legibles para la versión pública, pero las transiciones deberán funcionar correctamente tanto con URLs legibles como con enlaces simples.

## Estado actual

Las decisiones de arquitectura y alcance han sido registradas. No se ha iniciado todavía la implementación del sitio; el desarrollo comenzará cuando se reciba la orden de ejecución.

## Heroes interiores portables — implementación en SIEMET Sections

- Los heroes interiores se administran individualmente en SIEMET Sections → Heroes de páginas, asociados a una página de WordPress. No se crea un plugin por página.
- Comparten estructura de WordPress local: imagen de fondo, degradado, breadcrumb y contenido arriba a la izquierda. El Home y el navbar son independientes.
- Breadcrumb: INICIO / PÁGINA; se incluyen antecesores si la página tiene jerarquía. Los niveles anteriores son enlaces con animación de texto y la página actual no es un enlace.
- Descripción opcional. Dos botones opcionales con texto y enlace editables: principal blanco y secundario transparente con borde blanco. Ambos aceptan URLs http/https y rutas internas desde `/`, y comparten animación de texto.
- Se insertan con `[siemet_page_hero]` por página asociada o `[siemet_page_hero id="123"]` para seleccionar un registro publicado explícitamente. Las páginas existentes no se reescriben al actualizar el plugin.
- Los seis heroes de referencia pueden crearse voluntariamente en borrador; sus imágenes proceden del WordPress local. Los heroes interiores conservan los tamaños propios de la referencia local (72px desktop y 48px móvil para títulos), separados de las modificaciones del slideshow del Home.

## Transiciones portables — SIEMET Sections

- El plugin permite activar las transiciones globales, independientemente del navbar y los heroes. Desactivadas inicialmente.
- Entrada y salida tienen duración predeterminada de 850ms; espera antes de revelar: 280ms. Los tres tiempos son administrables.
- Panel #1e3388 con título Geist Medium blanco. No aplicar estilos tipográficos a los elementos existentes de Elementor.
- El título de llegada se obtiene de WordPress, incluidas entradas y archivos de Blog; para la salida se usa el título explícito del enlace o se intenta obtener del documento destino sin retrasar la navegación más allá de la animación.
- Excluir acciones AJAX, administración, descargas, anclas y enlaces externos. Respetar movimiento reducido y limpiar animaciones al volver mediante la caché de navegación.

## Capitalización de títulos de heroes

Los títulos principales de todos los heroes del plugin deben mostrarse siempre en mayúsculas (Home, páginas, productos y servicios). Se aplica mediante CSS sin alterar el contenido guardado. Subtítulos y descripciones conservan su capitalización original.

## Alturas de cards de Soluciones en el cliente

En `[siemet_services]` todos los cards de cada fila igualan su altura al mayor de esa fila, incluido el CTA. Las acciones quedan alineadas abajo. Esta decisión prevalece para este componente sobre los criterios anteriores de altura independiente. No se fija una altura común para todo el grid.

Los títulos mostrados durante las transiciones entre páginas también deben aparecer siempre en mayúsculas, incluidas las capas de salida y llegada.


## Regla de tipografía de heroes — 2 de noviembre de 2026

- Texto de todos los botones de hero: **17px**, Geist Mono Semibold600, en desktop y móvil. No reducirlo al copiar medidas de Paper.
- Tags de los heroes: **17px**, conservando el peso y estilo acordados del tag (sector: Geist Mono Medium500).
- Esta regla tiene prioridad sobre tamaños distintos en referencias visuales y sobre reglas anteriores de16px móvil para botones. Las descripciones conservan sus medidas independientes.
- Navbar conserva su regla propia de15px/peso500. Los tags de cards no se modifican por esta decisión.

## Redes sociales del header — 17 de noviembre de 2026

Se aprueba usar los SVG de marca originales de Paper para TikTok, Instagram, Facebook y YouTube como excepción a Lucide. Orden y enlaces definidos en la referencia de shortcodes.

## Redes sociales del footer — 21 de noviembre de 2026

Las cuatro redes del navbar pasan a la franja inferior del footer entre los créditos y los derechos reservados. Se reutilizan sus enlaces y SVG de marca. Esta mejora se incluye en SIEMET Sections para WoodMart.
