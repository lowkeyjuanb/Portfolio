const { copyFileSync, mkdirSync, rmSync, readFileSync, writeFileSync } = require("node:fs");
const { renderToString } = require("react-dom/server");
const { getPortfolio, routes } = require("./content.js");
const portfolio = require("./portfolio.compiled.js");

const origin = "https://jbarrera.dev";

function schemaFor(site, path) {
  const { lang, page, title, description, contact } = site;
  const profile = {
    "@type": "Person", "@id": origin + "/#juan-barrera",
    name: "Juan Barrera", alternateName: "Juan de Dios Barrera",
    url: origin + site.routes.about, image: origin + "/assets/juan.webp",
    jobTitle: site.t("Software Engineer", "Ingeniero de software"),
    sameAs: [contact.linkedin, contact.github]
  };
  const type = { about: "ProfilePage", work: "CollectionPage", contact: "ContactPage" }[page] || "WebPage";
  const data = {
    "@context": "https://schema.org", "@type": type,
    name: title, url: origin + path, inLanguage: lang, description,
    isPartOf: { "@type": "WebSite", "@id": origin + "/#site", name: "Juan Barrera", url: origin + "/" }
  };
  if (page === "about" || page === "home") data.mainEntity = profile;
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}

const template = readFileSync("index.html", "utf8");
function render(lang, page, path) {
  const site = getPortfolio(lang, page);
  const values = {
    origin, lang, page, path, locale: site.t("en_US", "es_MX"),
    schema: schemaFor(site, path), en: routes.en[page], es: routes.es[page],
    title: site.title, description: site.description, markup: renderToString(portfolio(site))
  };
  return template.replace(/{{(\w+)}}/g, (_, key) => ["markup", "schema"].includes(key) ? values[key] :
    values[key].replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;"));
}

const pages = Object.entries(routes).flatMap(([lang, paths]) =>
  Object.entries(paths).map(([page, path]) => [path, render(lang, page, path)])
);

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist/assets", { recursive: true });
for (const [path, html] of pages) {
  const dir = path === "/" ? "dist" : "dist" + path;
  mkdirSync(dir, { recursive: true });
  writeFileSync(dir + "/index.html", html);
}
copyFileSync("dist/index.html", "portfolio.html");

// Keep only canonical pages in the sitemap. Language pairs are declared in
// the HTML head, using the same route table. Filters and fragments are UI state.
const urls = pages.map(([path]) => "  <url><loc>" + origin + path + "</loc></url>");
writeFileSync("dist/sitemap.xml", [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls, "</urlset>", ""
].join("\n"));
writeFileSync("dist/robots.txt", [
  "User-agent: *", "Allow: /", "Disallow: /api/", "", "Sitemap: " + origin + "/sitemap.xml", ""
].join("\n"));
// The legacy export remains available in the checkout, but never as a duplicate page.
writeFileSync("dist/_redirects", "/portfolio.html / 301\n/portfolio / 301\n/portfolio/ / 301\n");

// Only public portfolio files belong in the Cloudflare assets directory.
const assets = require("./public-assets.json");
for (const asset of assets) copyFileSync("assets/" + asset, "dist/assets/" + asset);

for (const file of ["content.js", "portfolio.css", "portfolio.compiled.js", "showcase.js"]) {
  copyFileSync(file, "dist/" + file);
}

const three = "node_modules/three/";
for (const file of ["three.module.min.js", "three.core.min.js"]) {
  copyFileSync(three + "build/" + file, "dist/" + file);
}
copyFileSync(three + "examples/jsm/loaders/SVGLoader.js", "dist/SVGLoader.js");
copyFileSync(three + "examples/jsm/utils/BufferGeometryUtils.js", "dist/BufferGeometryUtils.js");
copyFileSync(three + "LICENSE", "dist/three-license.txt");

for (const pkg of ["react", "react-dom"]) {
  const file = pkg + ".production.min.js";
  copyFileSync("node_modules/" + pkg + "/umd/" + file, "dist/" + file);
  copyFileSync("node_modules/" + pkg + "/LICENSE", "dist/" + pkg + "-license.txt");
}

const archivo = "node_modules/@fontsource-variable/archivo";
copyFileSync(archivo + "/files/archivo-latin-wght-normal.woff2", "dist/assets/archivo.woff2");
copyFileSync(archivo + "/LICENSE", "dist/assets/archivo-license.txt");
