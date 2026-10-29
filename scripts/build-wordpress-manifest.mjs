import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { blogPosts } from "./blog-data.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const output = join(root, "wordpress", "migration", "content-manifest.json");

const read = (path) => readFile(join(root, path), "utf8");
const decode = (value = "") =>
  value
    .replaceAll("&amp;", "&")
    .replaceAll("&nbsp;", " ")
    .replaceAll("&#x20;", " ")
    .replaceAll("&quot;", '"')
    .replaceAll("&#039;", "'")
    .replaceAll("&hellip;", "…");
const plain = (value = "") =>
  decode(value.replace(/<svg\b[\s\S]*?<\/svg>/gi, "").replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
const capture = (html, expression, group = 1) => html.match(expression)?.[group]?.trim() ?? "";
const mediaPath = (path = "") => path.replace(/^\//, "");
const slugFromHref = (href = "") => href.split("?")[0].split("/").filter(Boolean).at(-1) ?? "";
const cards = (html, className) => [
  ...html.matchAll(new RegExp(`<article class="[^"]*${className}[^"]*"[^>]*>[\\s\\S]*?<\\/article>`, "gi")),
].map((match) => match[0]);
const imageFrom = (html, className = "") => {
  const scope = className
    ? capture(html, new RegExp(`<img class="[^"]*${className}[^"]*"[^>]*>`, "i"), 0)
    : capture(html, /<img\b[^>]*>/i, 0);
  return mediaPath(capture(scope, /\bsrc="([^"]+)"/i));
};
const sectionFrom = (html, className) =>
  capture(html, new RegExp(`<section class="[^"]*${className}[^"]*"[\\s\\S]*?<\\/section>`, "i"), 0);
const templateFrom = (source, functionName) =>
  capture(source, new RegExp("const " + functionName + " = \\(\\) => `([\\s\\S]*?)`;", "i"));

async function solutions() {
  const listing = await read("soluciones/index.html");
  const result = [];

  for (const card of cards(listing, "solution-card")) {
    const href = capture(card, /class="solution-card__link"\s+href="([^"]+)"/i);
    const slug = slugFromHref(href);
    const detail = await read(`soluciones/${slug}/index.html`);
    const hero = capture(detail, /<section class="page-hero[^"]*"[\s\S]*?<\/section>/i, 0);
    const descriptionHtml = capture(hero, /<div class="page-hero__description">([\s\S]*?)<\/div>/i);
    const overview = capture(detail, /<section class="service-overview"[\s\S]*?(?=<div data-shared-process>)/i, 0);
    const groups = [...overview.matchAll(/<section class="service-overview__group"[\s\S]*?<h3[^>]*>([\s\S]*?)<\/h3>[\s\S]*?<ul[^>]*>([\s\S]*?)<\/ul>[\s\S]*?<\/section>/gi)].map(
      (match) => ({
        title: plain(match[1]),
        items: [...match[2].matchAll(/<li>([\s\S]*?)<\/li>/gi)].map((item) => plain(item[1])),
      }),
    );

    result.push({
      slug,
      title: plain(capture(card, /<h2[^>]*>([\s\S]*?)<\/h2>/i)),
      excerpt: plain(capture(card, /<p class="text-body">([\s\S]*?)<\/p>/i)),
      image: imageFrom(hero, "page-hero__image") || imageFrom(card, "solution-card__image"),
      heroDescription: [...descriptionHtml.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map((match) => plain(match[1])),
      ctaText: plain(capture(hero, /<a class="button[^>]*>([\s\S]*?)<\/a>/i)),
      ctaUrl: capture(hero, /<a class="button[^>]*href="([^"]+)"/i),
      overviewTitle: plain(capture(overview, /<h2[^>]*>([\s\S]*?)<\/h2>/i)),
      overviewDescription: plain(capture(overview, /<div class="service-overview__row">[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>/i)),
      groups,
    });
  }

  return result;
}

async function products() {
  const html = await read("productos/index.html");
  const atmosphericStart = html.indexOf('data-products-panel="atmospheric"');

  return cards(html, "product-card").map((card) => {
    const position = html.indexOf(card);
    const family = atmosphericStart >= 0 && position > atmosphericStart ? "Protección atmosférica" : "Acero estructural";
    const label = plain(capture(card, /<p class="product-card__label">([\s\S]*?)<\/p>/i));
    const href = capture(card, /class="product-card__link"\s+href="([^"]+)"/i);

    return {
      slug: slugFromHref(href),
      title: plain(capture(card, /<h2[^>]*>([\s\S]*?)<\/h2>/i)),
      excerpt: plain(capture(card, /<p class="text-body">([\s\S]*?)<\/p>/i)),
      image: imageFrom(card, "product-card__image"),
      family,
      tags: label ? [label] : [],
    };
  });
}

async function resources() {
  const html = await read("recursos/index.html");
  return cards(html, "resource-card").map((card) => {
    const tags = [...card.matchAll(/<span>([^<]+)<\/span>/gi)].map((match) => plain(match[1]));
    return {
      slug: capture(card, /<h2>([\s\S]*?)<\/h2>/i).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      title: plain(capture(card, /<h2>([\s\S]*?)<\/h2>/i)),
      excerpt: "",
      image: imageFrom(card, "resource-card__image"),
      documentType: tags[0] ?? "",
      elementType: tags[1] ?? "",
      downloadEnabled: false,
    };
  });
}

async function projects() {
  const listing = await read("proyectos/index.html");
  const result = [];

  for (const card of cards(listing, "project-card")) {
    const href = capture(card, /class="project-link"\s+href="([^"]+)"/i);
    const slug = slugFromHref(href);
    const detail = await read(`proyectos/${slug}/index.html`);
    const facts = Object.fromEntries(
      [...detail.matchAll(/<dt>([^<]+)<\/dt>\s*<dd>([\s\S]*?)<\/dd>/gi)].map((match) => [plain(match[1]).toLowerCase(), plain(match[2])]),
    );
    const gallery = capture(detail, /<div class="project-detail-gallery[^"]*">([\s\S]*?)<\/div>/i);
    const nextHref = capture(detail, /<h2[^>]*>Siguiente proyecto<\/h2>[\s\S]*?class="project-link"\s+href="([^"]+)"/i);

    result.push({
      slug,
      title: plain(capture(card, /<h2[^>]*>([\s\S]*?)<\/h2>/i)),
      excerpt: plain(capture(detail, /class="project-detail-hero__description">([\s\S]*?)<\/p>/i)),
      image: imageFrom(card, "project-card__image"),
      eyebrow: plain(capture(card, /<div class="project-label">[\s\S]*?<\/span>([\s\S]*?)<\/div>/i)),
      client: facts.cliente ?? plain(capture(card, /Cliente:\s*([\s\S]*?)<\/p>/i)),
      scope: facts.alcance ?? plain(capture(card, /Alcance:\s*([\s\S]*?)<\/p>/i)),
      solution: facts["solución"] ?? "",
      location: facts["ubicación"] ?? "",
      bodyTitle: plain(capture(detail, /id="project-development-title">([\s\S]*?)<\/h2>/i)),
      bodyDescription: plain(capture(detail, /id="project-development-title">[\s\S]*?<p class="text-body">([\s\S]*?)<\/p>/i)),
      gallery: [...gallery.matchAll(/<img\b[^>]*src="([^"]+)"/gi)].map((match) => mediaPath(match[1])),
      nextProject: slugFromHref(nextHref),
    });
  }

  return result;
}

async function pages() {
  const homeHtml = await read("index.html");
  const sharedSource = await read("scripts/components/shared-components.js");
  const hero = capture(homeHtml, /<section class="hero"[\s\S]*?<\/section>/i, 0);
  const media = [...hero.matchAll(/<figure class="hero-slide[^"]*"[\s\S]*?<\/figure>/gi)].map((match) => {
    const figure = match[0];
    const video = capture(figure, /<source\s+src="([^"]+)"/i);
    return {
      media: mediaPath(video || capture(figure, /<img\s+src="([^"]+)"/i)),
      mediaType: video ? "video" : "image",
    };
  });
  const copy = [...hero.matchAll(/<article class="hero-copy[^"]*"[\s\S]*?<\/article>/gi)].map((match) => {
    const article = match[0];
    return {
      title: plain(capture(article, /<h1[^>]*>([\s\S]*?)<\/h1>/i)),
      description: plain(capture(article, /<p class="text-body">([\s\S]*?)<\/p>/i)),
      buttonText: plain(capture(article, /<a class="button[^>]*>([\s\S]*?)<\/a>/i)),
      buttonUrl: capture(article, /<a class="button[^>]*href="([^"]+)"/i),
    };
  });

  const aboutSection = sectionFrom(homeHtml, "about section");
  const about = {
    heading: plain(capture(aboutSection, /<h2[^>]*>([\s\S]*?)<\/h2>/i)),
    items: [...aboutSection.matchAll(/<button[^>]*data-gallery-thumb[^>]*>/gi)].map((match) => {
      const button = match[0];
      return {
        media: mediaPath(capture(button, /data-src="([^"]+)"/i)),
        title: decode(capture(button, /data-title="([^"]+)"/i)),
        description: decode(capture(button, /data-description="([^"]+)"/i)),
        alt: decode(capture(button, /data-alt="([^"]+)"/i)),
      };
    }),
  };

  const trajectorySection = sectionFrom(homeHtml, "trajectory section");
  const trajectoryImages = [...trajectorySection.matchAll(/<article class="trajectory-card trajectory-card--image">([\s\S]*?)<\/article>/gi)]
    .map((match) => ({ media: imageFrom(match[1]), alt: decode(capture(match[1], /\balt="([^"]*)"/i)) }));
  const trajectory = {
    heading: plain(capture(trajectorySection, /<h2[^>]*>([\s\S]*?)<\/h2>/i)),
    items: [...trajectorySection.matchAll(/<article class="trajectory-card trajectory-card--metric">([\s\S]*?)<\/article>/gi)].map((match, index) => ({
      number: capture(match[1], /data-counter-target="([^"]+)"/i),
      title: plain(capture(match[1], /<h3[^>]*>([\s\S]*?)<\/h3>/i)),
      description: plain(capture(match[1], /<p class="text-body">([\s\S]*?)<\/p>/i)),
      ...(trajectoryImages[index] ?? {}),
    })),
  };

  const processMarkup = templateFrom(sharedSource, "createProcess");
  const process = {
    heading: plain(capture(processMarkup, /<h2[^>]*>([\s\S]*?)<\/h2>/i)),
    description: plain(capture(processMarkup, /<div class="process__heading-copy">[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>/i)),
    items: [...processMarkup.matchAll(/<details class="process-step"[\s\S]*?<\/details>/gi)].map((match) => ({
      title: plain(capture(match[0], /<span class="heading heading--medium">([\s\S]*?)<\/span>/i)),
      description: plain(capture(match[0], /<p class="text-body">([\s\S]*?)<\/p>/i)),
      media: mediaPath(capture(match[0], /<img\b[^>]*src="([^"]+)"/i)),
      alt: decode(capture(match[0], /<img\b[^>]*alt="([^"]*)"/i)),
    })),
  };

  const industriesSection = sectionFrom(homeHtml, "industries section");
  const industryTabs = [...industriesSection.matchAll(/<button class="industry-tab[^"]*"[\s\S]*?<\/button>/gi)].map((match) => ({
    icon: capture(match[0], /lucide-([a-z0-9-]+)"/i),
    title: plain(capture(match[0], /<span class="heading heading--medium">([\s\S]*?)<\/span>/i)),
  }));
  const industryImages = [...industriesSection.matchAll(/<figure class="industry-slide[^"]*"[\s\S]*?<\/figure>/gi)].map((match) => ({
    media: imageFrom(match[0]),
    alt: decode(capture(match[0], /\balt="([^"]*)"/i)),
  }));
  const industries = {
    heading: plain(capture(industriesSection, /<h2[^>]*>([\s\S]*?)<\/h2>/i)),
    items: industryTabs.map((item, index) => ({ ...item, ...(industryImages[index] ?? {}) })),
  };

  const clientsSection = sectionFrom(homeHtml, "clients section");
  const clients = {
    heading: plain(capture(clientsSection, /<h2[^>]*>([\s\S]*?)<\/h2>/i)),
    description: plain(capture(clientsSection, /<div class="section-heading[^"]*">[\s\S]*?<p class="text-body">([\s\S]*?)<\/p>/i)),
    items: [...clientsSection.matchAll(/<article class="client-card"[\s\S]*?<\/article>/gi)].map((match) => ({
      name: plain(capture(match[0], /data-client-label>([\s\S]*?)<\/p>/i)),
      media: imageFrom(match[0]),
      alt: decode(capture(match[0], /\balt="([^"]*)"/i)),
    })),
  };

  const faq = {
    heading: "Preguntas frecuentes",
    background: "assets/images/home/faq/background.png",
    items: [...sharedSource.matchAll(/\{\s*question:\s*"((?:\\.|[^"])*)",\s*answer:\s*"((?:\\.|[^"])*)",?\s*\}/g)].map((match) => ({
      question: JSON.parse(`"${match[1]}"`),
      answer: JSON.parse(`"${match[2]}"`),
    })),
  };

  const ctaMarkup = templateFrom(sharedSource, "createProjectCta");
  const cta = {
    media: mediaPath(capture(ctaMarkup, /<img\b[^>]*src="([^"]+)"/i)),
    title: plain(capture(ctaMarkup, /<h2[^>]*>([\s\S]*?)<\/h2>/i)),
    description: plain(capture(ctaMarkup, /<p class="text-body">([\s\S]*?)<\/p>/i)),
    buttonText: plain(capture(ctaMarkup, /<a class="button[^"]*"[^>]*>([\s\S]*?)<\/a>/i)),
    buttonUrl: capture(ctaMarkup, /<a class="button[^"]*"[^>]*href="([^"]+)"/i),
  };

  const aboutHtml = await read("nosotros/index.html");
  const aboutHero = sectionFrom(aboutHtml, "page-hero");
  const aboutIntro = sectionFrom(aboutHtml, "about-intro");
  const introCards = [...aboutIntro.matchAll(/<article class="about-intro__card">([\s\S]*?)<\/article>/gi)].map((match) => ({
    title: plain(capture(match[1], /<h2[^>]*>([\s\S]*?)<\/h2>/i)),
    description: [...match[1].matchAll(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/gi)].map((paragraph) => plain(paragraph[1])).join("\n\n"),
    media: imageFrom(match[1]),
    alt: decode(capture(match[1], /\balt="([^"]*)"/i)),
  }));
  const purposeSection = sectionFrom(aboutHtml, "about-purpose");
  const purposeItems = [...purposeSection.matchAll(/<article class="about-purpose__item">([\s\S]*?)<\/article>/gi)].map((match) => match[1]);
  const visionStatements = purposeItems[1]
    ? [...purposeItems[1].matchAll(/<(?:h2|p) class="heading heading--feature about-purpose__statement">([\s\S]*?)<\/(?:h2|p)>/gi)].map((match) => plain(match[1]))
    : [];
  const valuesSection = sectionFrom(aboutHtml, "about-values");
  const aboutPage = {
    kind: "about",
    slug: "nosotros",
    title: "Nosotros",
    excerpt: "",
    hero: {
      title: plain(capture(aboutHero, /<h1[^>]*>([\s\S]*?)<\/h1>/i)),
      media: imageFrom(aboutHero, "page-hero__image"),
      alt: decode(capture(aboutHero, /\balt="([^"]*)"/i)),
    },
    content: {
      dnaTitle: introCards[0]?.title ?? "",
      dnaDescription: introCards[0]?.description ?? "",
      dnaMedia: introCards[0]?.media ?? "",
      dnaAlt: introCards[0]?.alt ?? "",
      valueTitle: introCards[1]?.title ?? "",
      valueDescription: introCards[1]?.description ?? "",
      valueMedia: introCards[1]?.media ?? "",
      valueAlt: introCards[1]?.alt ?? "",
      mission: plain(capture(purposeItems[0] ?? "", /<h2[^>]*>([\s\S]*?)<\/h2>/i)),
      vision: visionStatements[0] ?? "",
      visionExtra: visionStatements[1] ?? "",
      purposeMedia: imageFrom(purposeSection, ""),
      purposeAlt: decode(capture(purposeSection, /<div class="about-purpose__media">[\s\S]*?\balt="([^"]*)"/i)),
    },
    values: {
      heading: plain(capture(valuesSection, /<h2[^>]*>([\s\S]*?)<\/h2>/i)),
      description: plain(capture(valuesSection, /<div class="section-heading[^"]*">[\s\S]*?<p class="text-body">([\s\S]*?)<\/p>/i)),
      items: [...valuesSection.matchAll(/<button[^>]*data-gallery-thumb[^>]*>/gi)].map((match) => ({
        media: mediaPath(capture(match[0], /data-src="([^"]+)"/i)),
        alt: decode(capture(match[0], /data-alt="([^"]*)"/i)),
        title: decode(capture(match[0], /data-title="([^"]+)"/i)),
        description: decode(capture(match[0], /data-description="([^"]+)"/i)),
      })),
    },
    faq,
  };

  return [
    {
      kind: "home",
      slug: "inicio",
      title: "Home",
      excerpt: "",
      hero: media.map((item, index) => ({ ...item, ...(copy[index] ?? {}) })),
      about,
      trajectory,
      process,
      industries,
      clients,
      faq,
      cta,
    },
    aboutPage,
    {
      kind: "blog",
      slug: "blog",
      title: "Blog",
      excerpt: "",
    },
  ];
}

const manifest = {
  version: 1,
  generatedFrom: relative(root, root) || ".",
  archives: {
    solutions: { title: "Soluciones", image: "assets/images/solutions/hero.avif" },
    products: { title: "Productos", image: "assets/images/products/hero.avif" },
    resources: { title: "Recursos", image: "assets/images/resources/hero.webp" },
    projects: { title: "Proyectos", image: "assets/images/projects/hero.avif" },
    blog: { title: "Blog", image: "assets/images/blog/hero-blog.avif" },
  },
  pages: await pages(),
  solutions: await solutions(),
  products: await products(),
  resources: await resources(),
  projects: await projects(),
  posts: blogPosts.map((post) => ({
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    image: mediaPath(post.image),
    imageAlt: post.imageAlt,
    categories: post.categories,
    date: post.date,
    essentials: post.essentials,
    sections: post.sections.map(([title, description]) => ({ title, description })),
  })),
};

await mkdir(dirname(output), { recursive: true });
await writeFile(output, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
console.log(`Manifest written to ${output}`);
console.log(
  JSON.stringify({
    solutions: manifest.solutions.length,
    products: manifest.products.length,
    resources: manifest.resources.length,
    projects: manifest.projects.length,
    posts: manifest.posts.length,
    pages: manifest.pages.length,
  }),
);
