import { createRequire } from 'node:module'
import packageJson from 'tailwindxss/package.json'

import indexCss from 'tailwindxss/index.css' with { type: 'file' }
import preflightCss from 'tailwindxss/preflight.css' with { type: 'file' }
import themeCss from 'tailwindxss/theme.css' with { type: 'file' }
import utilitiesCss from 'tailwindxss/utilities.css' with { type: 'file' }

const localResolve = createRequire(import.meta.url).resolve

globalThis.__tw_resolve = (id, baseDir) => {
  let isEmbeddedFileBase = baseDir === '/$bunfs/root' || baseDir?.includes(':/~BUN/root')
  const likelyEmbeddedFile =
    id === 'tailwindxss' ||
    id.startsWith('tailwindxss/') ||
    id.startsWith('@tailwindxss/') ||
    isEmbeddedFileBase

  if (!likelyEmbeddedFile) {
    return false
  }

  id = id.startsWith('tailwindxss/')
    ? id.slice(12)
    : isEmbeddedFileBase && id.startsWith('./')
      ? id.slice(2)
      : id

  switch (id) {
    case 'index':
    case 'index.css':
    case 'tailwindxss':
      return localResolve(indexCss)
    case 'theme':
    case 'theme.css':
      return localResolve(themeCss)
    case 'preflight':
    case 'preflight.css':
      return localResolve(preflightCss)
    case 'utilities':
    case 'utilities.css':
      return localResolve(utilitiesCss)
    case '@tailwindcss/forms':
    case '@tailwindcss/typography':
    case '@tailwindcss/aspect-ratio':
      return id
    default:
      return false
  }
}
globalThis.__tw_load = async (id) => {
  if (id.endsWith('@tailwindcss/forms')) {
    return require('@tailwindcss/forms')
  } else if (id.endsWith('@tailwindcss/typography')) {
    return require('@tailwindcss/typography')
  } else if (id.endsWith('@tailwindcss/aspect-ratio')) {
    return require('@tailwindcss/aspect-ratio')
  } else {
    return undefined
  }
}
globalThis.__tw_version = packageJson.version

// We use a plugin to make sure that the JS APIs are bundled with the standalone
// CLI and can be imported inside configs and plugins
Bun.plugin({
  name: 'bundle-tailwindxss-apis',
  target: 'bun',
  async setup(build) {
    // These imports must be static strings otherwise they won't be bundled
    let bundled = {
      tailwindxss: await import('tailwindxss'),
      'tailwindxss/colors': await import('tailwindxss/colors'),
      'tailwindxss/colors.js': await import('tailwindxss/colors'),
      'tailwindxss/plugin': await import('tailwindxss/plugin'),
      'tailwindxss/plugin.js': await import('tailwindxss/plugin'),
      'tailwindxss/package.json': await import('tailwindxss/package.json'),
      'tailwindxss/lib/util/flattenColorPalette':
        await import('tailwindxss/lib/util/flattenColorPalette'),
      'tailwindxss/lib/util/flattenColorPalette.js':
        await import('tailwindxss/lib/util/flattenColorPalette'),
      'tailwindxss/defaultTheme': await import('tailwindxss/defaultTheme'),
      'tailwindxss/defaultTheme.js': await import('tailwindxss/defaultTheme'),
    }

    for (let [id, exports] of Object.entries(bundled)) {
      build.module(id, () => ({
        loader: 'object',
        exports: {
          ...exports,
          __esModule: true,
        },
      }))
    }
  },
})

await import('../../@tailwindcss-cli/src/index.ts')
