import { defineConfig } from 'vite';
import reactPlugin from '@vitejs/plugin-react';
import cssInjectedByJsPlugin from 'vite-plugin-css-injected-by-js';
import libAssetsPlugin from '@laynezh/vite-plugin-lib-assets';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Hook bundle config. Lib mode emits a single ES module that the shell
 * imports dynamically (ADR-011). Externals MUST match the shell importmap.
 *
 * G16: CSS embedded into app.js via vite-plugin-css-injected-by-js — the
 * shell only fetches app.js; a stranded style.css would 404.
 *
 * G31: libAssetsPlugin emits image imports as separate files in dist/assets/
 * instead of base64-inlining (would balloon app.js to MB).
 */
export default defineConfig({
  plugins: [
    reactPlugin(),
    cssInjectedByJsPlugin(),
    libAssetsPlugin({
      outputPath: 'assets',
      name: '[name]-[contenthash:8].[ext]',
      publicUrl:
        process.env.BUNDLE_ASSET_HOST ??
        'https://staging-bundles.usehook.net/__SLUG__/',
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '~': path.resolve(__dirname, './'),
    },
  },
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  build: {
    lib: {
      entry: path.resolve(__dirname, 'source.jsx'),
      formats: ['es'],
      fileName: () => 'app.js',
    },
    rollupOptions: {
      external: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        '@hook-sdk/sdk',
        '@hook-sdk/template',
      ],
      output: {
        entryFileNames: 'app.js',
        chunkFileNames: 'chunks/[name]-[hash].js',
        assetFileNames: '[name].[ext]',
      },
    },
    cssCodeSplit: false,
    sourcemap: true,
    minify: 'esbuild',
    target: 'es2022',
  },
  server: { port: 5174, host: true },
});
