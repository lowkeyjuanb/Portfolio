const { test } = require("node:test");
const assert = require("node:assert/strict");
const { existsSync, readFileSync, readdirSync } = require("node:fs");
const { join } = require("node:path");
const { getPortfolio, routes } = require("./content.js");

const pages = new Map();
for (const paths of Object.values(routes)) {
  for (const path of Object.values(paths)) {
    pages.set(path, readFileSync(join("dist", path, "index.html"), "utf8"));
  }
}

for (const [lang, paths] of Object.entries(routes)) {
  for (const [page, path] of Object.entries(paths)) {
    test(path + " renders localized HTML and links to existing content", () => {
      const site = getPortfolio(lang, page);
      const html = pages.get(path);
      assert.ok(html.includes('<html lang="' + lang + '" data-page="' + page + '">'));
      assert.ok(html.includes("<title>" + site.title.replaceAll("&", "&amp;") + "</title>"));
      const languageLink = html.match(/<a [^>]*hreflang=[^>]*>/i)?.[0];
      assert.ok(languageLink?.includes('href="' + site.alternate + '"'));
      assert.equal(html.match(/<h1\b/g)?.length, 1);
      assert.doesNotMatch(html, /\{\{\w+\}\}|href="(?:tel:|[^"]*\.pdf)/i);
      assert.ok(html.includes(site.cvLink));
      assert.ok(html.includes('href="' + paths.privacy + '"'));
      assert.doesNotMatch(html, /data-quote-preview|<form|challenges.cloudflare\.com|class="privacy-row draft"/);
      const nav = html.match(/<nav .*?<\/nav>/)[0];
      for (const dest of [paths.services, paths.work, paths.about, paths.contact]) assert.ok(nav.includes('href="' + dest + '"'));
      assert.doesNotMatch(nav, /href="#/);
      assert.doesNotMatch(nav, /mailto:/);

      const ids = Array.from(html.matchAll(/ id="([^"]+)"/g), match => match[1]);
      assert.equal(new Set(ids).size, ids.length);
      for (const [, href] of html.matchAll(/ (?:src|href)="([/#][^"]*)"/g)) {
        const [link, id] = href.split("#");
        const target = link.split("?")[0];
        if (target.includes(".")) {
          assert.ok(existsSync(join("dist", target)), href);
        } else {
          const dest = pages.get(target || path);
          assert.ok(dest, href);
          if (id) assert.ok(dest.includes('id="' + id + '"'), href);
        }
      }
    });
  }

  test(lang + " keeps the home page focused on selected work and about on experience", () => {
    const home = pages.get(paths.home);
    const about = pages.get(paths.about);
    assert.deepEqual([...home.matchAll(/<article id="([^"]+)">/g)].map(m => m[1]), ["gaia", "jappy"]);
    assert.doesNotMatch(home, /id="(?:experience|services|about|stack)"|href="#(?:work|jappy)"/);
    assert.match(home, /class="art-target"[^>]+/);
    assert.match(home, /class="slide-title"[^>]*aria-haspopup="dialog"/);
    assert.ok(home.includes('class="text-link" href="' + paths.work + '"'));
    assert.match(about, /id="about"/);
    assert.match(about, /id="stack"/);
    assert.match(about, /id="experience"/);
    assert.ok(about.includes('src="/assets/juan.webp"'));
    assert.equal(about.match(/<details/g).length, getPortfolio(lang, "about").experience.length);
  });

  test(lang + " home links all five service summaries to the matching examples", () => {
    const home = pages.get(paths.home);
    const summary = home.match(/<section class="block service-summary".*?<\/section>/s)[0];
    assert.ok(home.indexOf('id="home"') < home.indexOf(summary));
    assert.ok(home.indexOf(summary) < home.indexOf('id="work"'));
    assert.equal(summary.match(/<li>/g).length, 5);
    for (const service of getPortfolio(lang, "home").services) {
      assert.ok(summary.includes('href="' + paths.services + "#" + service.id + '"'));
      assert.ok(summary.includes(service.summary));
      assert.ok(summary.includes(service.name.replaceAll("&", "&amp;")));
    }
  });

  test(lang + " home ends with a project inquiry and a compact footer", () => {
    const site = getPortfolio(lang, "home");
    const home = pages.get(paths.home);
    const start = home.indexOf('id="start"');
    assert.ok(start > home.indexOf('id="work"'));
    const section = home.slice(start, home.indexOf("</main>"));
    assert.match(section, /<h2 id="contact-title">/);
    assert.match(section, /<option value="unsure" selected=""/);
    assert.ok(section.includes(site.contactEmail("unsure").replaceAll("&", "&amp;")));
    assert.ok(section.includes('href="' + paths.privacy + '"'));
    const footer = home.slice(home.indexOf("<footer"));
    assert.doesNotMatch(footer, /<h2|class="email"/);
    for (const href of [site.contact.github, site.contact.linkedin, site.cvLink, paths.privacy]) {
      assert.ok(footer.includes('href="' + href + '"'));
    }
    assert.match(pages.get(paths.contact), /<option value="unsure" selected=""/);
  });

  test(lang + " keeps regional copy and presents Gaia in the same reader as other projects", () => {
    for (const path of [paths.home, paths.work, paths.services]) {
      const body = pages.get(path).match(/<main.*?<\/main>/s)[0];
      assert.match(body, /San Diego/);
      assert.match(body, /Tijuana/);
      assert.doesNotMatch(body, /href="[^"]*espacio-gaia/);
      assert.match(body, /<button [^>]*aria-haspopup="dialog"[^>]*>(?:<span class="example-caption">)?Espacio Gaia/);
    }
    const home = pages.get(paths.home).match(/<section id="home".*?<\/section>/s)[0];
    assert.match(home, /Baja California/);
    assert.match(home, lang === "en" ? /Southern California/ : /[Ss]ur de California/);
  });

  test(lang + " explains how to start any project from Work and Services", () => {
    const site = getPortfolio(lang, "work");
    assert.doesNotMatch(site.description, /yoga|Gaia/i);
    for (const route of [paths.work, paths.services]) {
      const html = pages.get(route);
      const section = html.match(/<section class="process"[^>]*>(.*?)<\/section>/s)[1];
      assert.ok(html.includes('href="#process"'));
      assert.equal(section.match(/<li>/g).length, 3);
      for (const [title, text] of site.process) {
        assert.ok(section.includes(title) && section.includes(text));
      }
      assert.ok(section.includes('href="' + paths.contact + '?service=unsure"'));
      assert.match(section, /<details id="estimate"><summary>/);
      assert.doesNotMatch(section, /Espacio Gaia|yoga|Instagram/);
    }
    assert.doesNotMatch(pages.get(paths.home), /id="process"/);
    assert.ok(pages.get(paths.contact).includes('value="unsure"'));
  });

  test(lang + " shows every service, example and direct quote link on Services", () => {
    const site = getPortfolio(lang, "services");
    const expected = {
      websites: ["gaia", "carlo", "biomonke", "equivity"],
      mobile: ["jappy", "weeii"],
      custom: ["migration"],
      automation: ["review"],
      support: ["equivity"]
    };
    assert.deepEqual(Object.fromEntries(site.services.map(s => [s.id, s.projects])), expected);
    const path = paths.services;
    const html = pages.get(path);
    for (const { id, name, projects } of site.services) {
      const row = html.match(new RegExp('<section class="service-option" id="' + id + '"[^>]*>(.*?)</section>'))?.[1];
      assert.ok(row, path + "#" + id);
      assert.doesNotMatch(row, /aria-expanded| hidden=""/);
      const captions = Array.from(row.matchAll(/class="example-caption">([^<]+)/g), match => match[1]);
      assert.deepEqual(captions, projects.map(key => {
        if (id === "websites" && key === "equivity") return "Workforce";
        return site.projects.find(p => p.id === key).name;
      }));
      assert.ok(row.includes('href="' + paths.contact + '?service=' + id + '"'));
      assert.ok(pages.get(paths.contact).includes(site.inquiry(name).replaceAll("&", "&amp;")));
      assert.ok(row.includes(site.quote));
    }
    for (const project of site.projects) {
      const inferred = site.projectService(project);
      if (["biomonke", "equivity"].includes(project.id)) assert.equal(inferred, undefined);
      else assert.ok(inferred.projects.includes(project.id));
    }
    assert.equal(site.process.length, 3);
    assert.ok(pages.get(paths.services).includes('<details id="estimate"><summary>'));
  });

  test(lang + " contact provides service email drafts, hiring and CV access without a live form", () => {
    const site = getPortfolio(lang, "contact");
    const html = pages.get(paths.contact);
    assert.match(html, /id="contact"/);
    assert.doesNotMatch(html, /<form|<textarea|<input/);
    assert.ok(html.includes(site.cvLink));
    assert.deepEqual(site.contactTopics.map(topic => topic.id), ["unsure", "hiring", ...site.services.map(s => s.id)]);
    for (const path of [paths.home, paths.contact]) {
      assert.doesNotMatch(pages.get(path), /value="general"|General question|Consulta general|o una duda/);
    }
    assert.equal(site.contactEmail("invalid"), site.contactEmail("unsure"));
    assert.equal(site.contactEmail("general"), site.contactEmail("unsure"));
    assert.notEqual(site.contactEmail("hiring"), site.contactEmail("unsure"));
    for (const { id } of site.contactTopics) {
      assert.ok(html.includes('value="' + id + '"'));
      assert.ok(html.includes(site.contactEmail(id).replaceAll("&", "&amp;")));
    }
    assert.ok(pages.get(paths.services).includes(paths.contact + "?service=unsure"));
  });

  test(lang + " distinguishes the Workforce homepage from Equivity’s main site", () => {
    const site = getPortfolio(lang, "home");
    const equivity = site.projects.find(p => p.id === "equivity");
    assert.equal(equivity.link, "https://workforce.equivityva.com/");
    assert.equal(equivity.supportLink.href, "https://equivityva.com/");
    const description = site.experience.find(([company]) => company === "Equivity")[3];
    assert.match(description, /Workforce/);
    assert.match(description, /equivityva\.com/);
  });

  test(lang + " archive supports multiple categories without duplicate projects", () => {
    const site = getPortfolio(lang, "work");
    const work = pages.get(paths.work);
    const ids = Array.from(work.matchAll(/<article id="([^"]+)">/g), match => match[1]);
    assert.deepEqual(ids, site.projects.map(project => project.id));
    assert.deepEqual(site.projects.find(project => project.id === "biomonke").groups, ["web", "apps"]);
    for (const project of site.projects) {
      assert.ok(project.groups.length);
      for (const group of project.groups) assert.ok(Object.hasOwn(site.categories, group));
      if (project.image) assert.ok(existsSync("dist/assets/" + project.image + ".webp"));
    }
  });
}

test("unpublished case study stays out of the public build", () => {
  for (const route of ["/work/espacio-gaia", "/es/proyectos/espacio-gaia"]) {
    assert.ok(!pages.has(route));
    assert.ok(!existsSync(join("dist", route)));
    assert.ok(!readFileSync("dist/sitemap.xml", "utf8").includes(route));
  }
  assert.ok(!existsSync("dist/drafts"));
  for (const file of ["content.js", "portfolio.compiled.js", "portfolio.css"]) {
    assert.doesNotMatch(readFileSync(join("dist", file), "utf8"), /GaiaStudy|booking-example|North Park/);
  }
});

test("privacy notices keep the confirmed contact, retention policy and ARCO steps in both languages", () => {
  for (const [lang, paths] of Object.entries(routes)) {
    const html = pages.get(paths.privacy);
    const email = getPortfolio(lang, "privacy").contact.email;
    const notice = html.split('class="wrap subpage privacy"')[1].split("</section>")[0];
    assert.ok(notice.includes("Juan de Dios Barrera"));
    assert.ok(notice.includes('href="mailto:' + email + '"'));
    assert.match(notice, /ARCO/);
    assert.match(notice, /Cloudflare Turnstile/);
    assert.match(notice, lang === "en" ? /Contact form/ : /Formulario de contacto/);
    assert.match(notice, /<details><summary>/);
    assert.doesNotMatch(notice, /Local preview|Vista previa local|formal notices|domicilio/i);
    assert.match(notice, lang === "en" ? /20 business days/ : /20 días hábiles/);
    assert.match(notice, lang === "en" ? /only as long as needed/ : /solo mientras sean necesarios/);
    assert.doesNotMatch(notice, /90 (days|días)|TURNSTILE_SECRET|JBARRERA_CONTACT_TURNSTILE/);
  }
});

test("publish only the portfolio, its licensed dependencies and selected assets", () => {
  const config = readFileSync("wrangler.toml", "utf8");
  assert.match(config, /directory = "\.\/dist"/);
  assert.match(config, /QUOTE_ENABLED = "(true|false)"/);
  assert.doesNotMatch(config, /QUOTE_PUBLIC_ADDRESS/);
  assert.doesNotMatch(readFileSync("dist/portfolio.compiled.js", "utf8"),
    /form\.address|config\.address|Domicilio para notificaciones|Address for notices/i);
  const files = new Set([
    "_redirects", "robots.txt", "sitemap.xml", "content.js", "portfolio.compiled.js", "portfolio.css", "showcase.js",
    "react.production.min.js", "react-dom.production.min.js", "react-license.txt", "react-dom-license.txt",
    "three-license.txt", "three.core.min.js", "three.module.min.js", "BufferGeometryUtils.js", "SVGLoader.js",
    "assets/archivo.woff2", "assets/archivo-license.txt",
    ...require("./public-assets.json").map(name => "assets/" + name),
    ...[...pages.keys()].map(path => join(path, "index.html").slice(1))
  ]);
  function check(dir) {
    for (const entry of readdirSync(join("dist", dir), { withFileTypes: true })) {
      const path = join(dir, entry.name);
      assert.ok(!entry.isSymbolicLink(), path);
      if (entry.isDirectory()) check(path);
      else if (path.startsWith("assets/")) {
        assert.match(path, /^assets\/(?:[a-z0-9-]+\.(?:webp|png|svg)|archivo\.woff2|archivo-license\.txt)$/);
      }
      if (entry.isFile()) assert.ok(files.delete(path), path);
    }
  }
  check("");
  assert.deepEqual([...files], []);
});

test("canonical paths, reciprocal language links, social tags and structured data agree", () => {
  const origin = "https://jbarrera.dev";
  const titles = new Set(), descriptions = new Set();
  for (const [lang, paths] of Object.entries(routes)) {
    for (const [page, path] of Object.entries(paths)) {
      const html = pages.get(path);
      const site = getPortfolio(lang, page);
      const url = origin + path;
      assert.ok(html.includes('<link rel="canonical" href="' + url + '">'));
      for (const [code, href] of [["en", routes.en[page]], ["es", routes.es[page]], ["x-default", routes.en[page]]]) {
        assert.ok(html.includes('hreflang="' + code + '" href="' + origin + href + '"'));
      }
      assert.ok(html.includes('property="og:url" content="' + url + '"'));
      assert.ok(html.includes('property="og:image" content="' + origin + '/assets/juan.webp"'));
      const data = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
      assert.equal(data.url, url);
      assert.equal(data.inLanguage, lang);
      assert.equal(data.name, site.title);
      assert.equal(data.description, site.description);
      if (page === "about") {
        assert.equal(data["@type"], "ProfilePage");
        assert.equal(data.mainEntity.url, url);
        assert.deepEqual(data.mainEntity.sameAs, [site.contact.linkedin, site.contact.github]);
      }
      assert.doesNotMatch(html, /noindex|localhost|127\.0\.0\.1/);
      assert.ok(!titles.has(site.title) && !descriptions.has(site.description));
      titles.add(site.title);
      descriptions.add(site.description);
    }
  }
});

test("crawler files list exactly the canonical pages and retire the duplicate home", () => {
  const robots = readFileSync("dist/robots.txt", "utf8");
  assert.match(robots, /^User-agent: \*\nAllow: \/\nDisallow: \/api\/\n\nSitemap: https:\/\/jbarrera\.dev\/sitemap\.xml\n$/);
  const sitemap = readFileSync("dist/sitemap.xml", "utf8");
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  assert.deepEqual(urls.sort(), [...pages.keys()].map(path => "https://jbarrera.dev" + path).sort());
  assert.equal(existsSync("dist/portfolio.html"), false);
  const redirects = readFileSync("dist/_redirects", "utf8").split("\n");
  for (const path of ["/portfolio.html", "/portfolio", "/portfolio/"]) assert.ok(redirects.includes(path + " / 301"));
});

test("headings follow the page hierarchy and controls describe existing elements", () => {
  for (const [path, html] of pages) {
    let last = 0;
    for (const [, level] of html.matchAll(/<h([1-6])\b/g)) {
      assert.ok(Number(level) <= last + 1, path + " skips a heading level");
      last = Number(level);
    }
    for (const [, id] of html.matchAll(/aria-(?:labelledby|describedby|controls)="([^"]+)"/g)) {
      assert.ok(html.includes('id="' + id + '"'), path + " lacks " + id);
    }
  }
  for (const paths of Object.values(routes)) {
    assert.equal(pages.get(paths.work).match(/<h2 class="project-title">/g).length, 8);
    assert.equal(pages.get(paths.home).match(/<h3 class="project-title">/g).length, 2);
    assert.equal(pages.get(paths.services).match(/<h2 id="[^"]+-name">/g).length, 5);
  }
});
