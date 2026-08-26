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
    id === 'tailwindcss' ||
    id.startsWith('tailwindxss/') ||
    id.startsWith('tailwindcss/') ||
    id.startsWith('@tailwindxss/') ||
    isEmbeddedFileBase

  if (!likelyEmbeddedFile) {
    return false
  }

  id =
    id.startsWith('tailwindxss/') || id.startsWith('tailwindcss/')
      ? id.slice(12)
      : isEmbeddedFileBase && id.startsWith('./')
        ? id.slice(2)
        : id

  switch (id) {
    case 'index':
    case 'index.css':
    case 'tailwindxss':
    case 'tailwindcss':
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
    let core = {
      index: await import('tailwindxss'),
      colors: await import('tailwindxss/colors'),
      plugin: await import('tailwindxss/plugin'),
      packageJson: await import('tailwindxss/package.json'),
      flattenColorPalette: await import('tailwindxss/lib/util/flattenColorPalette'),
      defaultTheme: await import('tailwindxss/defaultTheme'),
    }

    // Official plugins still require('tailwindcss/plugin') etc. Alias both names
    // so the standalone binary can bundle @tailwindcss/forms, typography, and
    // aspect-ratio.
    let bundled = {
      tailwindxss: core.index,
      'tailwindxss/colors': core.colors,
      'tailwindxss/colors.js': core.colors,
      'tailwindxss/plugin': core.plugin,
      'tailwindxss/plugin.js': core.plugin,
      'tailwindxss/package.json': core.packageJson,
      'tailwindxss/lib/util/flattenColorPalette': core.flattenColorPalette,
      'tailwindxss/lib/util/flattenColorPalette.js': core.flattenColorPalette,
      'tailwindxss/defaultTheme': core.defaultTheme,
      'tailwindxss/defaultTheme.js': core.defaultTheme,
      tailwindcss: core.index,
      'tailwindcss/colors': core.colors,
      'tailwindcss/colors.js': core.colors,
      'tailwindcss/plugin': core.plugin,
      'tailwindcss/plugin.js': core.plugin,
      'tailwindcss/package.json': core.packageJson,
      'tailwindcss/lib/util/flattenColorPalette': core.flattenColorPalette,
      'tailwindcss/lib/util/flattenColorPalette.js': core.flattenColorPalette,
      'tailwindcss/defaultTheme': core.defaultTheme,
      'tailwindcss/defaultTheme.js': core.defaultTheme,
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
