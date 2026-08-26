import { describe } from 'vitest'
import { css, js, json, test } from '../utils'

const variantConfig = {
  string: {
    'postcss.config.js': js`
      module.exports = {
        plugins: {
          tailwindxss: {},
        },
      }
    `,
  },
  ESM: {
    'postcss.config.mjs': js`
      import tailwindxss from 'tailwindxss'
      export default {
        plugins: [tailwindxss()],
      }
    `,
  },
  CJS: {
    'postcss.config.cjs': js`
      let tailwindxss = require('tailwindxss')
      module.exports = {
        plugins: [tailwindxss()],
      }
    `,
  },
}

describe.each(Object.keys(variantConfig))('%s', (variant) => {
  test(
    `can not use \`tailwindxss\` as a postcss module`,
    {
      fs: {
        ...variantConfig[variant],
        'package.json': json`
          {
            "dependencies": {
              "postcss": "^8",
              "postcss-cli": "^10",
              "tailwindxss": "workspace:^"
            }
          }
        `,
        'src/index.css': css`@import 'tailwindxss';`,
      },
    },
    async ({ exec, expect }) => {
      await expect(
        exec('pnpm postcss src/index.css --output dist/out.css', undefined, { ignoreStdErr: true }),
      ).rejects.toThrow(
        `It looks like you're trying to use \`tailwindxss\` directly as a PostCSS plugin. The PostCSS plugin has moved to a separate package, so to continue using Tailwind CSS with PostCSS you'll need to install \`@tailwindxss/postcss\` and update your PostCSS configuration.`,
      )
    },
  )
})
