import { candidate, css, html, js, json, test } from '../utils'

test(
  'builds the `@headlessui/tailwindxss` plugin utilities (CJS)',
  {
    fs: {
      'package.json': json`
        {
          "type": "commonjs",
          "dependencies": {
            "postcss": "^8",
            "postcss-cli": "^10",
            "tailwindxss": "workspace:^",
            "@tailwindxss/postcss": "workspace:^",
            "@headlessui/tailwindxss": "^0.2.1"
          }
        }
      `,
      'postcss.config.cjs': js`
        let tailwindxss = require('@tailwindxss/postcss')
        module.exports = {
          plugins: [tailwindxss()],
        }
      `,
      'index.html': html`
        <div className="ui-open:flex"></div>
      `,
      'src/index.css': css`
        @reference 'tailwindxss/theme';
        @import 'tailwindxss/utilities';
        @plugin '@headlessui/tailwindxss';
      `,
    },
  },
  async ({ fs, exec }) => {
    await exec('pnpm postcss src/index.css --output dist/out.css')

    await fs.expectFileToContain('dist/out.css', [candidate`ui-open:flex`])
  },
)

test(
  'builds the `@headlessui/tailwindxss` plugin utilities (ESM)',
  {
    fs: {
      'package.json': json`
        {
          "type": "module",
          "dependencies": {
            "postcss": "^8",
            "postcss-cli": "^10",
            "tailwindxss": "workspace:^",
            "@tailwindxss/postcss": "workspace:^",
            "@headlessui/tailwindxss": "^0.2.1"
          }
        }
      `,
      'postcss.config.mjs': js`
        import tailwindxss from '@tailwindxss/postcss'
        export default {
          plugins: [tailwindxss()],
        }
      `,
      'index.html': html`
        <div className="ui-open:flex"></div>
      `,
      'src/index.css': css`
        @reference 'tailwindxss/theme';
        @import 'tailwindxss/utilities';
        @plugin '@headlessui/tailwindxss';
      `,
    },
  },
  async ({ fs, exec }) => {
    await exec('pnpm postcss src/index.css --output dist/out.css')

    await fs.expectFileToContain('dist/out.css', [candidate`ui-open:flex`])
  },
)
