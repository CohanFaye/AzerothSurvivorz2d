# Azeroth Survivorz 2d

A dark-fantasy survivors action game featuring 13 classes, 26 races, 24 zones, 24 unlockable dungeons (with Normal & Heroic modes), talent trees, Tier 1–5 armor sets, and automatic local computer saves.

## Publishing on GitHub Pages (Works Out of the Box)

1. Extract the downloaded ZIP file.
2. Upload the extracted files to your GitHub repository.
3. In your repository, go to **Settings → Pages**:
   - **Option 1 (Easiest, no setup needed):** Under **Deploy from a branch**, pick `main` and **`/docs`** → Save.
   - **Option 2 (Auto-build):** Under **Source**, pick **GitHub Actions** (make sure the hidden `.github` folder was uploaded).
   - If you leave it on `main` and **`/ (root)`**, the page will automatically redirect straight to the built `/docs` version instead of showing a blank screen.

## Running Locally

```bash
npm install
npm run dev
```

To rebuild both `dist/` and `docs/`:

```bash
npm run build
```

## Optional Gameplay Video

Place a `gameplay.mp4` file inside the `public/` folder before building to display it automatically in the Gameplay Showcase section of the website.
