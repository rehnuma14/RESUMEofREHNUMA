# Rehnuma Ahmed — Personal Portfolio

A modern, editorial-grade personal portfolio website with a cursor-reactive 3D geometric background, computed project telemetry graphs, and interactive CV preview/print support. Built with zero build steps for instant deployment on **GitHub Pages**.

---

## About

I am **Rehnuma Ahmed**, a B.Sc. Computer Science & Engineering undergraduate at **Premier University, Chattogram** (Expected Graduation: 2028, CGPA: `3.88 / 4.00`). My work spans NLP research tooling, cashless transit interfaces, native Android emergency-response apps, full-stack web platforms, and off-grid Arduino IoT prototypes, alongside serving as **Vice Chair of the IEEE PUSB Women in Engineering (WIE) Affinity Group** and volunteering with **Red Crescent Youth**.

---

## Features

- **Cursor-Reactive 3D Background (`bg3d.js`):** Full-viewport HTML5 `<canvas>` rendering a depth-projected undulating perspective wave grid, rotating 3D wireframe polyhedra, and magnetic constellation links that react smoothly to cursor movement (respecting `prefers-reduced-motion`).
- **Interactive 3D Tilt & Glassmorphism (`styles.css`, `app.js`):** Perspective mouse-tilt on the Hero portrait card and project cards with cursor-tracked specular highlights, Dark Mode default (`#050509`) and Light Mode (`#EEF1F8`), persisted via `localStorage`.
- **Computed Project Statistics & Filtering:**
  - **Projects by Domain:** Clickable vertical bar graph (`Web & Full-Stack`, `Mobile & Desktop`, `AI & Data`, `Hardware & IoT`) synced with filter tabs.
  - **Stack Footprint:** Horizontal telemetry bars computed dynamically from project technologies.
  - **Role & Delivery Mix:** SVG donut chart breaking down Lead/Solo, Co-Builder, and Contributor builds alongside live demo and repository counts.
  - **Per-Card SVG Telemetry Visuals:** Domain-specific SVG charts inside each project's 3D preview container.
- **Timeline & Printable Resume Modal:** Filterable vertical timeline (`All`, `Leadership & Volunteering`, `Education`) and an accessible CV preview dialog with `@media print` styling for saving as PDF.
- **Contact Actions:** One-click copy-to-clipboard for email (`rehnumapuc@gmail.com`) and WhatsApp handle (`_reh_nu_ma_`), plus client-side form validation with `mailto:` composition.

---

## Tech Stack

- **Markup & Accessibility:** Semantic HTML5, SEO & Open Graph meta tags, ARIA live regions & keyboard navigation
- **Styling:** Tailwind CSS (CDN), Custom CSS3 Design Tokens, `Space Grotesk`, `Inter`, and `JetBrains Mono`
- **Interactivity & 3D Graphics:** Vanilla ES6+ JavaScript, HTML5 Canvas 2D Perspective Projection, Inline SVG Charts

---

## Project Structure

```text
.
├── index.html          # Semantic HTML5 layout, SEO/OG metadata, modals & sections
├── styles.css          # Dark/Light theme tokens, 3D card & glassmorphism styles, print CSS
├── data.js             # Single-source-of-truth portfolio data (profile, skills, projects, timeline)
├── bg3d.js             # Cursor-reactive 3D lattice, wireframe polyhedra & particle canvas
├── app.js              # Theme toggle, filters, telemetry charts, 3D tilt, resume modal & copy handlers
├── assets/
│   └── profile.jpg     # Portrait image rendered in the Hero 3D showcase
├── .gitignore
└── README.md
```

---

## Run Locally

Because the site uses zero-build static assets, you can run it locally with Python's built-in server:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

---

## Deploy to GitHub Pages

1. Initialize Git in this folder and push to your repository:
   ```bash
   git init
   git add .
   git commit -m "feat: add interactive 3D personal portfolio"
   git branch -M main
   git remote add origin https://github.com/rehnuma14/RESUMEofREHNUMA.git
   git push -u origin main
   ```
2. On GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` / `/ (root)`, and click **Save**.
4. Your portfolio will go live at `https://rehnuma14.github.io/RESUMEofREHNUMA/`.

---

## Connect

- **GitHub:** [github.com/rehnuma14](https://github.com/rehnuma14/)
- **LinkedIn:** [linkedin.com/in/reh-nu-ma](https://www.linkedin.com/in/reh-nu-ma/)
- **Email:** `rehnumapuc@gmail.com`
- **WhatsApp:** `_reh_nu_ma_`
