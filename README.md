# Azeroth Survivorz 2d

A dark-fantasy survivors action game featuring 13 classes, 26 races, 24 zones, 24 unlockable dungeons (with Normal & Heroic modes), talent trees, Tier 1–5 armor sets, and automatic local computer saves.

## Publishing on GitHub Pages

1. Extract the downloaded ZIP file.
2. Upload **all** files (including the hidden `.github/workflows/deploy.yml` folder) to your GitHub repository.
   - Tip: In the GitHub web uploader, make sure `.github` is included (drag the inner files/folders, or push with Git / GitHub Desktop).
3. In your repository, go to **Settings → Pages**.
4. Under **Build and deployment → Source**, select **GitHub Actions**.
5. GitHub will automatically build the app and publish it live—all paths are relative, so it works on any repository URL.

## Running Locally

```bash
npm install
npm run dev
```

To create a production build in `dist/`:

```bash
npm run build
```

## Optional Gameplay Video

Place a `gameplay.mp4` file inside the `public/` folder before building to display it automatically in the Gameplay Showcase section of the website.
