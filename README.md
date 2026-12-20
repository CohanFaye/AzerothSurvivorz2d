# Azeroth Survivorz 2d

A dark-fantasy survivors action game featuring 13 classes, 26 races, 24 zones, 24 unlockable dungeons (with Normal & Heroic modes), talent trees, Tier 1–5 armor sets, and automatic local computer saves.

## Publishing on GitHub Pages

1. Extract the downloaded ZIP file.
2. Upload the extracted files to your GitHub repository (including `index.html`, `app.bundle.js`, `app.bundle.css`, and `docs/`).
3. In your repository, go to **Settings → Pages**:
   - **Default (`main` / `(root)`):** Works immediately—`index.html` loads `app.bundle.js` and `app.bundle.css` directly with no setup needed.
   - **`main` / `/docs`:** Also works immediately.
   - **GitHub Actions:** Also works automatically if `.github/workflows/deploy.yml` was uploaded.

## Running Locally

```bash
npm install
npm run dev
```

To rebuild `dist/`, `docs/`, `app.bundle.js`, and `app.bundle.css`:

```bash
npm run build
```

## Optional Gameplay Video

Place a `gameplay.mp4` file in the root folder (next to `index.html`) or inside `public/` before building to display it automatically in the Gameplay Showcase section of the website.
