import { coverageConfigDefaults, defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';
import { resolve } from 'path';
import { readFileSync } from 'fs';
import { leafletGlobalPlugin } from '../../vite-plugins';

const envFile = readFileSync(resolve(__dirname, 'public/environment.js'), 'utf-8');
const apiUrlMatch = envFile.match(/apiUrl:\s*['"]([^'"]+)['"]/);
const apiUrl = apiUrlMatch?.[1] ?? '';

const STRAPI_LOCAL_URL = 'http://localhost:1337';
const strapiTarget = (process.env.VITE_STRAPI_LOCAL) ? STRAPI_LOCAL_URL : apiUrl;

export default defineConfig({
  plugins: [leafletGlobalPlugin, react(), svgr()],
  build: {
    outDir: 'build', // CRA's default build output
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-react',
              test: /node_modules\/(react|react-dom)\//,
              priority: 30,
            },
            {
              name: 'vendor-mui',
              test: /node_modules\/@material-ui\//,
              priority: 20,
            },
            {
              name: 'vendor-formio',
              test: /node_modules\/formiojs\//,
              priority: 19,
            },
            {
              name: 'vendor-state',
              test: /node_modules\/(rxjs|reselect|redux|@reduxjs)\//,
              priority: 15,
            },
            {
              name: 'vendor',
              test: /node_modules\//,
              priority: 10,
            },
          ],
        },
      },
    },
  },
  define: {
    global: 'window',
  },
  test: {
    globals: true,
    environment: 'happy-dom',
    environmentOptions: {
      happyDOM: {
        settings: {
          // Loading a 3rd-party script (e.g. Stripe) is already a no-op since JS evaluation is
          // disabled; this just stops happy-dom logging the resulting error as console noise.
          handleDisabledFileLoadingAsSuccess: true,
          // Components embed real iframes (e.g. YouTube); without this happy-dom actually fetches
          // their src over the network, which gets aborted on teardown and logs noise.
          disableIframePageLoading: true,
        },
      },
    },
    setupFiles: './src/setupTests.jsx',
    server: {
      deps: {
        inline: [
          'reapop',
          'react-transition-group',
          '@material-ui/core/styles',
          '@material-ui/core',
        ],
      },
    },
    coverage: {
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['**/build/**', '**/storybook/**', '*.stories.tsx', '**/*.styles.ts', 'public/**', 'scripts/**', ...coverageConfigDefaults.exclude],
      reporter: ['lcovonly', 'text-summary']
    }
  },
  resolve: {
    tsconfigPaths: true,
    // This is still important for monorepos
    dedupe: ['react', 'react-dom', 'react-router'],
  },
  css: {
    lightningcss: {
      errorRecovery: true,
    },
    preprocessorOptions: {
      scss: {
        quietDeps: true,
        silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'mixed-decls', 'abs-percent'],
      },
    },
  },
  server: {
    proxy: {
      '/cms/api': {
        target: strapiTarget,
        changeOrigin: true,
        // the cluster's Kong proxy-cache keys on the full URL, so a unique `cache` param
        // keeps local dev from showing CMS content that is up to a minute old
        rewrite: (path) => {
          const cmsPath = process.env.VITE_STRAPI_LOCAL ? path.replace(/^\/cms\/api/, '') : path;
          return `${cmsPath}${cmsPath.includes('?') ? '&' : '?'}cache=${Date.now()}`;
        },
      },
    },
  },
});
