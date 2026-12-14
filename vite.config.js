import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import viteImagemin from 'vite-plugin-imagemin'
import { readContent, validateContent, sitemap } from './scripts/content.js'
import { responsiveImages } from './scripts/resize-images.js'

export default defineConfig(({ mode }) => {
  const isDev = mode === 'development'

  return {
    base: "/",
    plugins: [
      responsiveImages(),
      {
        name: 'clinic-content',
        apply: 'build',
        buildStart() {
          const { pages } = validateContent(readContent())
          this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap(pages) })
        }
      },
      tailwindcss(),
      vue(),

      !isDev && viteImagemin({
        gifsicle: {
          optimizationLevel: 7,
          interlaced: false,
        },
        optipng: {
          optimizationLevel: 7,
        },
        mozjpeg: {
          quality: 80,
          progressive: true,
        },
        pngquant: {
          quality: [0.8, 0.9],
          speed: 4,
        },
        svgo: {
          plugins: [
            {
              name: 'removeViewBox',
            },
            {
              name: 'removeEmptyAttrs',
              active: false,
            },
          ],
        },
        webp: {
          quality: 80,
        }
      })
    ].filter(Boolean),
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: isDev
      ? {
          port: 7777,
          strictPort: true,
        }
      : undefined,
  }
})
