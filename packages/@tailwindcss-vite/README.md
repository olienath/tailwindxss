<p align="center">
  <a href="https://tailwindcss.com" target="_blank">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/olienath/tailwindxss/HEAD/.github/logo-dark.svg">
      <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/olienath/tailwindxss/HEAD/.github/logo-light.svg">
      <img alt="Tailwind CSS" src="https://raw.githubusercontent.com/olienath/tailwindxss/HEAD/.github/logo-light.svg" width="350" height="70" style="max-width: 100%;">
    </picture>
  </a>
</p>

<p align="center">
  A utility-first CSS framework for rapidly building custom user interfaces.
</p>

<p align="center">
    <a href="https://github.com/olienath/tailwindxss/actions"><img src="https://img.shields.io/github/actions/workflow/status/olienath/tailwindxss/ci.yml?branch=main" alt="Build Status"></a>
    <a href="https://www.npmjs.com/package/tailwindxss"><img src="https://img.shields.io/npm/dt/tailwindxss.svg" alt="Total Downloads"></a>
    <a href="https://github.com/olienath/tailwindxss/releases"><img src="https://img.shields.io/npm/v/tailwindxss.svg" alt="Latest Release"></a>
    <a href="https://github.com/olienath/tailwindxss/blob/main/LICENSE"><img src="https://img.shields.io/npm/l/tailwindxss.svg" alt="License"></a>
</p>

---

## Documentation

For full documentation, visit [tailwindxss.com](https://tailwindcss.com).

## Community

For help, discussion about best practices, or feature ideas:

[Discuss Tailwind CSS on GitHub](https://github.com/olienath/tailwindxss/discussions)

## Contributing

If you're interested in contributing to Tailwind CSS, please read our [contributing docs](https://github.com/olienath/tailwindxss/blob/main/.github/CONTRIBUTING.md) **before submitting a pull request**.

---

## `@tailwindxss/vite` plugin API

### Enabling or disabling Lightning CSS

By default, this plugin detects whether or not the CSS is being built for production by checking the `NODE_ENV` environment variable. When building for production Lightning CSS will be enabled otherwise it is disabled.

If you want to always enable or disable Lightning CSS the `optimize` option may be used:

```js
import tailwindxss from '@tailwindxss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    tailwindxss({
      // Disable Lightning CSS optimization
      optimize: false,
    }),
  ],
})
```

It's also possible to keep Lightning CSS enabled but disable minification:

```js
import tailwindxss from '@tailwindxss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    tailwindxss({
      // Enable Lightning CSS but disable minification
      optimize: { minify: false },
    }),
  ],
})
```
