# Juan Barrera — Portfolio

## Preview and test

Use a current Node.js LTS release and run `npm ci` once.

| Command | Purpose |
| --- | --- |
| `npm run dev` | [Email fallback](http://127.0.0.1:4173/). Quotes open Contact with the service already selected. Visitors can open an email draft. |
| `npm run preview` | [Local form preview](http://127.0.0.1:4174/contact). Simulated verification and delivery work offline. |
| `npm run preview:turnstile` | Same preview port, with Cloudflare’s public test widget and test token verification. Email delivery remains disabled. |
| `npm test` | Rebuild, check generated HTML and assets, and run Worker tests with simulated providers. |

Use sample information only. Set `PORT` to run multiple previews at once. The server listens on loopback. No test mode is set in the published HTML.

| Page | English | Español |
| --- | --- | --- |
| Home | [Home](http://127.0.0.1:4174/) | [Inicio](http://127.0.0.1:4174/es) |
| Homepage inquiry | [Let’s work together](http://127.0.0.1:4174/#start) | [Trabajemos juntos](http://127.0.0.1:4174/es#start) |
| Services | [Services](http://127.0.0.1:4174/services) | [Servicios](http://127.0.0.1:4174/es/servicios) |
| Work | [Work](http://127.0.0.1:4174/work) | [Proyectos](http://127.0.0.1:4174/es/proyectos) |
| How to start a project | [Work](http://127.0.0.1:4174/work#process) | [Servicios](http://127.0.0.1:4174/es/servicios#process) |
| About | [About](http://127.0.0.1:4174/about) | [Sobre mí](http://127.0.0.1:4174/es/sobre-mi) |
| Contact | [Contact](http://127.0.0.1:4174/contact) | [Contacto](http://127.0.0.1:4174/es/contacto) |
| Privacy | [Privacy](http://127.0.0.1:4174/privacy) | [Aviso de privacidad](http://127.0.0.1:4174/es/privacidad) |

The build renders twelve routes to HTML in `dist/`. React adds interactivity. English is the default. The language switch stores the choice locally and carries over service anchors, contact topics and project filters. Legacy homepage anchors resolve to the new pages.

## Search and deployment checks

The build emits `robots.txt` and `sitemap.xml` from the route list. Individual pages include reciprocal language alternatives, a canonical address, social previews and structured data. The sitemap only lists the canonical URLs. Cloudflare redirects the old portfolio export to the homepage. Set the public hostname in `build.js` if the domain changes.

Check `/contact?service=websites`, `/es/contacto?service=hiring` and the old `/#contact` link. The local preview simulates delivery. The Worker configuration enables delivery when all bindings are ready. The additional email link works independently.

## Editing

- Edit project descriptions, experience, services, contact information and routes in `content.js`. The project with ID `gaia` holds the temporary site URL. All projects open in the same quick view. Work and Services share the three steps in `process` and the payment FAQ. The existing `unsure` topic accepts general project requests.
- Each service provides a short bilingual summary for Home and longer copy for Services. Each service lists project IDs in display order. Each project can belong to multiple archive filters through its `groups` list.
- Edit components and interface copy in `portfolio.jsx`. Each `t(english, spanish)` pair supplies both languages.
- Edit layout, cursor and scroll effects in `portfolio.css`. The 3D carousel in `showcase.js` has SVG fallbacks. Reduced motion starts it paused.
- The build uses `index.html` as a template and regenerates `portfolio.html` and `portfolio.compiled.js`. Rebuild after edits.
- List public images in `public-assets.json`. When replacing covers, update the smaller WebP versions and 480 px website thumbnails too. The full site screenshots stay available for project details. Keep the CV, client identities for private work and internal screenshots out of the build.
- The project mark outlines are portfolio interpretations. The BiOMONKE crowd carries the studio’s AI image credit. The workflow illustrations use fictional data.
- React, ReactDOM, Three.js and Archivo ship with their licenses. The Cloudflare Worker serves only the generated `dist/` assets. The deployment build runs the tests, including an exact inventory check. A local build does not publish the site.
