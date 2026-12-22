import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        transformIndexHtml(html: string): string {
          return html.replace(
            /\s*<!--\s*STATIC_FALLBACK_START\s*-->[\s\S]*?<!--\s*STATIC_FALLBACK_END\s*-->/,
            ''
          );
        },
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          if (fs.existsSync(distDir) && process.env.GITHUB_ACTIONS !== 'true') {
            const docsDir = path.resolve(__dirname, 'docs');
            const cnamePath = path.join(docsDir, 'CNAME');
            const preservedCname = fs.existsSync(cnamePath) ? fs.readFileSync(cnamePath) : null;
            fs.rmSync(docsDir, {recursive: true, force: true});
            fs.cpSync(distDir, docsDir, {recursive: true, force: true});
            if (preservedCname) {
              fs.writeFileSync(cnamePath, preservedCname);
            }

            const assetsDir = path.resolve(distDir, 'assets');
            if (fs.existsSync(assetsDir)) {
              const files = fs.readdirSync(assetsDir);
              const jsFile = files.find((f) => /^index-.*\.js$/.test(f));
              const cssFile = files.find((f) => /^index-.*\.css$/.test(f));
              if (jsFile) {
                fs.copyFileSync(
                  path.join(assetsDir, jsFile),
                  path.resolve(__dirname, 'app.bundle.js')
                );
              }
              if (cssFile) {
                fs.copyFileSync(
                  path.join(assetsDir, cssFile),
                  path.resolve(__dirname, 'app.bundle.css')
                );
              }
            }
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
