# Instrucciones del proyecto SIEMET

## Decisiones del proyecto

Antes de diseñar, planificar o implementar el sitio, lee `decisiones-web-siemet.md` y respeta sus decisiones como requisitos del proyecto.

## Convención de trabajo: WordPress y cliente

- **WordPress** (también `wordpress` o `@wordpress`) se refiere a la web local del proyecto, ubicada en `wordpress/`. Cuando el usuario solicite cambios en WordPress, implementarlos primero en esa web local.
- **Cliente** se refiere al WordPress del cliente y a los plugins que el usuario llevará e instalará allí.
- A partir de ahora, las mejoras se basan en la implementación de `wordpress/` y en los plugins que se usan o se usarán en la web del cliente. No asumir que el frontend estático de la raíz es el destino de los cambios ni sincronizarlo automáticamente.
- El flujo es implementar y revisar el cambio en WordPress local, y actualizar y empaquetar el plugin correspondiente para el cliente por defecto. Omitir la actualización del plugin solo cuando el usuario lo indique expresamente.
- Una solicitud para el cliente implica trabajar en los plugins y entregables necesarios para que el usuario los lleve a su web; no implica desplegar directamente en el sitio del cliente.
- El cliente conserva su tema **WoodMart**. No se creará ni entregará un tema SIEMET para reemplazarlo; el tema SIEMET local puede seguir sirviendo como referencia de los componentes.
- Se llevarán únicamente partes seleccionadas mediante plugins, inicialmente los hero sections en las distintas ubicaciones de la web y el navbar. El alcance activo, hasta nueva indicación, es únicamente el navbar y su compatibilidad con WoodMart.

## Acceso a diseños de Figma

Cuando el usuario proporcione un enlace de Figma, usa siempre las herramientas MCP de Figma para acceder al archivo y al nodo indicado. Lee su estructura, componentes, propiedades, estilos y variables mediante el MCP; no te limites a interpretar la vista previa, capturas o frames adjuntos.

Si el MCP de Figma no está disponible, no está conectado o no tiene autorización para acceder al archivo, indícalo claramente antes de continuar. No sustituyas silenciosamente el acceso MCP por una interpretación visual del enlace.

## Uso del navegador

No uses el navegador integrado, Computer Use, @Browser ni @Chrome salvo que el usuario lo solicite explícitamente. Para Paper, utiliza exclusivamente Paper MCP. Prioriza siempre herramientas MCP y APIs estructuradas.

## Documentación de shortcodes

Cada vez que se cree o modifique un shortcode, actualizar `wordpress/REFERENCIA-SHORTCODES-Y-CSS.md` en el mismo cambio. Documentar su función, ubicación de uso, parámetros y valores por defecto, con un ejemplo y requisitos relevantes. Mantener también allí los cambios a los CSS de sobrescritura que se entreguen al usuario.

## Fragmentos de código para pegar

Guardar en `wordpress/snippets/` los fragmentos independientes que se entreguen para copiar y pegar en WordPress. Enlazar el archivo dentro del proyecto al entregarlo.
