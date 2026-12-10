<p align="center">
  <img src="images/logo/magnus-escudo-128.webp" alt="Magnus Monitoramento logo" width="96">
</p>

<p align="center">
  <b>English</b> · <a href="README.pt-BR.md">Português</a>
</p>

# Magnus Monitoramento: business website and product catalog

Website for **Magnus Monitoramento**, an electronic security company in Dourados, Mato Grosso do Sul, Brazil.
It presents the company's services (CCTV, alarms, electric fences, gate motors, access control, intercoms and structured cabling), a product catalog with category filters and a quote flow that ends in WhatsApp.

The site content is in Portuguese, since it serves local customers.

🔗 **Live:** [magnusmonitoramento.com.br](https://magnusmonitoramento.com.br)

![Home page](docs/screenshots/home-desktop.jpg)

| Catalog | Product | Mobile |
|---|---|---|
| ![Catalog](docs/screenshots/produtos.jpg) | ![Product](docs/screenshots/produto.jpg) | ![Mobile](docs/screenshots/home-mobile.jpg) |

## Highlights

- **Vanilla HTML, CSS and JavaScript**, no framework. The CSS is split into one file per section and bundled into `site.min.css`.
- **Local SEO:** a title and description for every page, Open Graph and Twitter Card, `sitemap.xml`, `robots.txt`, clean URLs (`/empresa`, `/produtos/intelbras-vhd-1520`) and JSON-LD structured data (`LocalBusiness`, `BreadcrumbList`, a service area with 15 cities).
- **Performance:** WebP images with `srcset` (480 / 960 px), `loading="lazy"`, a preloaded hero image and non-blocking font loading.
- **Accessibility:** a "skip to content" link, `aria-*` attributes on the menu and sections, visible focus and support for `prefers-reduced-motion`.
- **Responsive:** designed from phone to desktop, with a mobile menu.
- **Dynamic catalog:** a product list with category filters and a detail page with a gallery and lightweight image versions.
- **WhatsApp quotes:** the form builds the message and opens the chat already filled in.
- **LGPD:** a privacy policy page, following Brazil's data protection law.

## Project structure

```
├── index.html                 Home page
├── empresa.html               About the company
├── servicos.html              Services and FAQ
├── produtos.html              Catalog with filters
├── produto.html               Product details (by ?id=)
├── produtos/*.html            Pre-rendered product pages (clean URLs)
├── contato.html               Contact channels, map and quote form
├── politica-de-privacidade.html
├── css/
│   ├── style.css              Entry point that imports the modules below
│   ├── variables.css … responsive.css
│   └── site.min.css           Final bundle used by the pages
├── js/
│   ├── main.js                Menu, header, footer year, company data
│   ├── util.js                Shared helpers and API access (with static mode)
│   ├── produtos.js            Catalog list and filters
│   ├── produto.js             Product page and gallery
│   └── contato.js             Quote form → WhatsApp
├── data/                      Catalog in JSON for static mode
├── images/                    Logo, photos, brands and products
├── docs/                      README screenshots and repository cover image
├── sitemap.xml · robots.txt · favicon.ico
```

## Running locally

You need [Node.js](https://nodejs.org) installed.

```bash
npm install
npm run dev
```

Open http://localhost:3000. The local server handles URLs without `.html`, just like the live site.

### Static mode

In production, the catalog comes from an API (`/api/produtos`, `/api/categorias`).
When the API doesn't respond (when running locally, for example), `js/util.js` reads the same data from the `data/` folder. This way the project works fully on any static file server.

To update the static catalog, replace `data/produtos.json` and `data/categorias.json`.

### Editing the CSS

Edit the separate files in `css/` and build the final bundle:

```bash
npm run build:css
```

Then change the `?v=` of `site.min.css` in the pages so browsers download the new version.

## Tech stack

HTML5 · CSS3 (custom properties, grid, flexbox) · JavaScript (ES2017+) · JSON-LD · esbuild · Cloudflare

## Author

Built by **Allan Trautmann** · [GitHub](https://github.com/AllanTrautm4nn)

---

© 2026 Magnus Monitoramento. Manufacturer brands and logos belong to their owners and appear only to show the equipment the company works with. Magnus content and visual identity may not be reused without permission.
