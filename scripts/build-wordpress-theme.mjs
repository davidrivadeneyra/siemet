import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const themeRoot = join(projectRoot, "wordpress/wp-content/themes/siemet");

const read = (path) => readFile(join(projectRoot, path), "utf8");

const extractMain = (html) => {
  const match = html.match(/<main id="main-content">[\s\S]*?<\/main>/i);
  if (!match) throw new Error("No se encontro el contenido principal de la pagina.");
  return match[0];
};

const phpAsset = (path) =>
  `<?php echo esc_url( siemet_asset_url( '${path.replace(/^\/?assets\//, "")}' ) ); ?>`;

const convertAssetAttributes = (html) =>
  html
    .replace(/\b(src|data-src|poster)="(\/?assets\/[^"?]+)"/g, (_, attribute, path) => `${attribute}="${phpAsset(path)}"`)
    .replace(/\bhref="\/(?!\/)([^"#]*)"/g, (_, path) => `href="<?php echo esc_url( home_url( '/${path}' ) ); ?>"`)
    .replace(/<div\s+data-shared-project-cta><\/div>/g, "<?php get_template_part( 'template-parts/project-cta' ); ?>");

const createTemplate = (html, options = {}) => {
  const header = options.templateName ? `<?php\n/**\n * Template Name: ${options.templateName}\n */\n\n` : "<?php\n";
  const modal = options.includeProductModal
    ? html.match(/<dialog class="product-modal"[\s\S]*?<\/dialog>/i)?.[0] ?? ""
    : "";
  const content = [extractMain(html), modal].filter(Boolean).join("\n");
  return `${header}get_header();\n?>\n${convertAssetAttributes(content)}\n<?php\nget_footer();\n`;
};

await mkdir(join(themeRoot, "assets"), { recursive: true });
await mkdir(join(themeRoot, "template-parts"), { recursive: true });
await Promise.all([
  cp(join(projectRoot, "styles"), join(themeRoot, "assets/css"), { recursive: true, force: true }),
  cp(join(projectRoot, "scripts"), join(themeRoot, "assets/js"), {
    recursive: true,
    force: true,
    filter: (source) => !source.endsWith("build-wordpress-theme.mjs") && !source.endsWith("build-wordpress-manifest.mjs") && !source.endsWith("build-wordpress-packages.sh"),
  }),
  cp(join(projectRoot, "assets/brand"), join(themeRoot, "assets/brand"), { recursive: true, force: true }),
  cp(join(projectRoot, "assets/ico"), join(themeRoot, "assets/ico"), { recursive: true, force: true }),
  cp(join(projectRoot, "assets/icons"), join(themeRoot, "assets/icons"), { recursive: true, force: true }),
  cp(join(projectRoot, "assets/images"), join(themeRoot, "assets/images"), { recursive: true, force: true }),
  cp(join(projectRoot, "assets/videos"), join(themeRoot, "assets/videos"), { recursive: true, force: true }),
]);

const [home, about, blog, products, resources, projects] = await Promise.all([
  read("index.html"),
  read("nosotros/index.html"),
  read("blog/index.html"),
  read("productos/index.html"),
  read("recursos/index.html"),
  read("proyectos/index.html"),
]);

await Promise.all([
  // front-page.php is maintained dynamically; do not overwrite its CPT query.
  writeFile(join(themeRoot, "page-nosotros.php"), createTemplate(about, { templateName: "Nosotros" })),
  // page-soluciones.php is maintained as a dynamic siemet_solution query.
  writeFile(join(themeRoot, "page-productos.php"), createTemplate(products, { templateName: "Productos", includeProductModal: true })),
  writeFile(join(themeRoot, "page-recursos.php"), createTemplate(resources, { templateName: "Recursos" })),
  writeFile(join(themeRoot, "page-proyectos.php"), createTemplate(projects, { templateName: "Proyectos" })),
  writeFile(join(themeRoot, "template-parts/blog-index.php"), convertAssetAttributes(extractMain(blog))),
]);
