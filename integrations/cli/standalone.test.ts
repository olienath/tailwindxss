import nodeFs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { candidate, css, html, IS_WINDOWS, js, json, test, ts } from '../utils'

const STANDALONE_BINARY = (() => {
  switch (os.platform()) {
    case 'win32':
      return 'tailwindcss-windows-x64.exe'
    case 'darwin':
      return os.arch() === 'x64' ? 'tailwindcss-macos-x64' : 'tailwindcss-macos-arm64'
    case 'linux':
      return os.arch() === 'x64' ? 'tailwindcss-linux-x64' : 'tailwindcss-linux-arm64'
    default:
      throw new Error(`Unsupported platform: ${os.platform()} ${os.arch()}`)
  }
})()

test(
  'does not scan itself for candidates',
  {
    fs: {
      'package.json': json`
        {
          "dependencies": {}
        }
      `,
      'src/index.css': css` @import 'tailwindxss'; `,
    },
  },
  async ({ root, fs, exec }) => {
    let sourceBinary = path.resolve(
      __dirname,
      `../../packages/@tailwindcss-standalone/dist/${STANDALONE_BINARY}`,
    )
    let binary = IS_WINDOWS ? 'tailwindcss.exe' : 'tailwindxss'
    let localBinary = path.join(root, binary)
    await nodeFs.copyFile(sourceBinary, localBinary)

    if (!IS_WINDOWS) {
      await nodeFs.chmod(localBinary, 0o755)
    }

    await exec(`${IS_WINDOWS ? binary : `./${binary}`} --input src/index.css --output dist/out.css`)

    await fs.expectFileNotToContain('dist/out.css', [
      candidate`flex`,
      candidate`grid`,
      candidate`underline`,
    ])
  },
)

test(
  'includes first-party plugins',
  {
    fs: {
      'package.json': json`
        {
          "dependencies": {
            "tailwindxss": "workspace:^",
            "@tailwindxss/cli": "workspace:^"
          }
        }
      `,
      'index.html': html`
        <div className="prose">
          <h1>Headline</h1>
        </div>
        <input type="text" class="form-input" />
        <div class="aspect-w-16"></div>
      `,
      'src/index.css': css`
        @reference 'tailwindxss/theme';
        @import 'tailwindxss/utilities';

        @plugin '@tailwindcss/forms';
        @plugin '@tailwindcss/typography';
        @plugin '@tailwindcss/aspect-ratio';
      `,
    },
  },
  async ({ fs, exec }) => {
    await exec(
      `${path.resolve(__dirname, `../../packages/@tailwindcss-standalone/dist/${STANDALONE_BINARY}`)} --input src/index.css --output dist/out.css`,
    )

    await fs.expectFileToContain('dist/out.css', [
      candidate`form-input`,
      candidate`prose`,
      candidate`aspect-w-16`,
    ])
  },
)

test(
  'includes js APIs for plugins',
  {
    fs: {
      'package.json': json`
        {
          "dependencies": {}
        }
      `,
      'index.html': html`
        <div class="underline example1 example2 example3"></div>
      `,
      'src/index.css': css`
        @import 'tailwindxss/theme' theme(reference);
        @import 'tailwindxss/utilities';
        @plugin './plugin.js';
        @plugin './plugin.cjs';
        @plugin './plugin.ts';
      `,
      'src/plugin.js': js`
        import plugin from 'tailwindxss/plugin'

        // Make sure all available JS APIs can be imported and used
        import * as tw from 'tailwindxss'
        import colors from 'tailwindxss/colors'
        import flattenColorPalette from 'tailwindxss/lib/util/flattenColorPalette'
        import defaultTheme from 'tailwindxss/defaultTheme'
        import * as pkg from 'tailwindxss/package.json'

        export default plugin(function ({ addUtilities }) {
          addUtilities({
            '.example1': {
              '--version': pkg.version,
              '--default-theme': typeof defaultTheme,
              '--flatten-color-palette': typeof flattenColorPalette,
              '--colors': typeof colors,
              '--core': typeof tw,
              color: 'red',
            },
          })
        })
      `,
      'src/plugin.cjs': js`
        const plugin = require('tailwindxss/plugin')

        // Make sure all available JS APIs can be imported and used
        const tw = require('tailwindxss')
        const colors = require('tailwindxss/colors')
        const flattenColorPalette = require('tailwindxss/lib/util/flattenColorPalette')
        const defaultTheme = require('tailwindxss/defaultTheme')
        const pkg = require('tailwindxss/package.json')

        module.exports = plugin(function ({ addUtilities }) {
          addUtilities({
            '.example2': {
              '--version': pkg.version,
              '--default-theme': typeof defaultTheme,
              '--flatten-color-palette': typeof flattenColorPalette,
              '--colors': typeof colors,
              '--core': typeof tw,
              color: 'red',
            },
          })
        })
      `,
      'src/plugin.ts': ts`
        import plugin from 'tailwindxss/plugin'

        // Make sure all available JS APIs can be imported and used
        import * as tw from 'tailwindxss'
        import colors from 'tailwindxss/colors'
        import flattenColorPalette from 'tailwindxss/lib/util/flattenColorPalette'
        import defaultTheme from 'tailwindxss/defaultTheme'
        import * as pkg from 'tailwindxss/package.json'

        export interface PluginOptions {}

        export default plugin(function ({ addUtilities }) {
          addUtilities({
            '.example3': {
              '--version': pkg.version,
              '--default-theme': typeof defaultTheme,
              '--flatten-color-palette': typeof flattenColorPalette,
              '--colors': typeof colors,
              '--core': typeof tw,
              color: 'red',
            },
          })
        })
      `,
    },
  },
  async ({ fs, exec }) => {
    await exec(
      `${path.resolve(__dirname, `../../packages/@tailwindcss-standalone/dist/${STANDALONE_BINARY}`)} --input src/index.css --output dist/out.css`,
    )

    await fs.expectFileToContain('dist/out.css', [
      candidate`underline`,
      candidate`example1`,
      candidate`example2`,
      candidate`example3`,
    ])
  },
)
